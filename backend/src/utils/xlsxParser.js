const zlib = require("zlib");

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function decodeXmlEntities(str) {
  if (!str) return "";
  return String(str)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function extractZipEntries(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 22) {
    throw new Error("ไฟล์ไม่ใช่รูปแบบ .xlsx ที่ถูกต้อง");
  }

  // Locate End of Central Directory (PK\x05\x06)
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (
      buffer[i] === 0x50 &&
      buffer[i + 1] === 0x4b &&
      buffer[i + 2] === 0x05 &&
      buffer[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("ไม่พบโครงสร้าง ZIP ในไฟล์ .xlsx (ไฟล์อาจเสียหายหรือไม่ใช่ .xlsx จริง)");
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = new Map();

  let ptr = cdOffset;
  for (let idx = 0; idx < totalEntries && ptr + 46 <= buffer.length; idx++) {
    if (
      buffer[ptr] !== 0x50 ||
      buffer[ptr + 1] !== 0x4b ||
      buffer[ptr + 2] !== 0x01 ||
      buffer[ptr + 3] !== 0x02
    ) {
      break;
    }

    const method = buffer.readUInt16LE(ptr + 10);
    const compressedSize = buffer.readUInt32LE(ptr + 20);
    const fileNameLen = buffer.readUInt16LE(ptr + 28);
    const extraLen = buffer.readUInt16LE(ptr + 30);
    const commentLen = buffer.readUInt16LE(ptr + 32);
    const localHeaderOffset = buffer.readUInt32LE(ptr + 42);

    const fileName = buffer.slice(ptr + 46, ptr + 46 + fileNameLen).toString("utf8");
    ptr += 46 + fileNameLen + extraLen + commentLen;

    if (fileName.endsWith("/")) continue;
    if (
      localHeaderOffset + 30 > buffer.length ||
      buffer[localHeaderOffset] !== 0x50 ||
      buffer[localHeaderOffset + 1] !== 0x4b ||
      buffer[localHeaderOffset + 2] !== 0x03 ||
      buffer[localHeaderOffset + 3] !== 0x04
    ) {
      continue;
    }

    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressedSlice = buffer.slice(dataStart, dataStart + compressedSize);

    let fileBuf;
    if (method === 0) {
      fileBuf = compressedSlice;
    } else if (method === 8) {
      fileBuf = zlib.inflateRawSync(compressedSlice);
    } else {
      continue;
    }
    entries.set(fileName.replace(/\\/g, "/"), fileBuf);
  }

  return entries;
}

function parseSharedStrings(xmlText) {
  if (!xmlText) return [];
  const list = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m;
  while ((m = siRegex.exec(xmlText)) !== null) {
    // Strip phonetic guide <rPh>...</rPh> if present
    const siBody = m[1].replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, "");
    let text = "";
    const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tm;
    while ((tm = tRegex.exec(siBody)) !== null) {
      text += decodeXmlEntities(tm[1]);
    }
    list.push(text);
  }
  return list;
}

function parseDateStyleIndices(stylesXml) {
  const dateStyleIds = new Set();
  if (!stylesXml) return dateStyleIds;

  const customDateFmtIds = new Set();
  const numFmtRegex = /<numFmt\b([^>]*)\/?>/g;
  let m;
  while ((m = numFmtRegex.exec(stylesXml)) !== null) {
    const attrs = m[1];
    const idMatch = attrs.match(/numFmtId="(\d+)"/);
    const codeMatch = attrs.match(/formatCode="([^"]*)"/);
    if (idMatch && codeMatch) {
      const cleaned = codeMatch[1].replace(/\[[^\]]*\]/g, "").replace(/"[^"]*"/g, "");
      if (/[ymd]/i.test(cleaned)) {
        customDateFmtIds.add(Number(idMatch[1]));
      }
    }
  }

  const xfsMatch = stylesXml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);
  if (xfsMatch) {
    const xfRegex = /<xf\b([^>]*)(?:\/>|>[\s\S]*?<\/xf>)/g;
    let xfIdx = 0;
    let xfm;
    while ((xfm = xfRegex.exec(xfsMatch[1])) !== null) {
      const numFmtMatch = xfm[1].match(/numFmtId="(\d+)"/);
      if (numFmtMatch) {
        const fid = Number(numFmtMatch[1]);
        const isBuiltinDate = (fid >= 14 && fid <= 22) || (fid >= 45 && fid <= 47);
        if (isBuiltinDate || customDateFmtIds.has(fid)) {
          dateStyleIds.add(xfIdx);
        }
      }
      xfIdx++;
    }
  }
  return dateStyleIds;
}

function excelSerialToIsoDate(serial) {
  const num = Number(serial);
  if (!Number.isFinite(num) || num <= 0 || num > 100000) return String(serial);
  // Excel 1900 date system epoch (accounting for 1900 leap year bug)
  const utcDays = Math.floor(num) - 25569;
  const dt = new Date(utcDays * 86400 * 1000);
  if (Number.isNaN(dt.getTime())) return String(serial);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function colRefToIndex(cellRef) {
  const match = String(cellRef || "").match(/^([A-Za-z]+)/);
  if (!match) return -1;
  const letters = match[1].toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return col - 1;
}

function parseAttributes(attrStr) {
  const attrs = {};
  const attrRe = /([A-Za-z0-9:_-]+)="([^"]*)"/g;
  let m;
  while ((m = attrRe.exec(attrStr || "")) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

function parseWorksheetMatrix(sheetXml, sharedStrings, dateStyleIds) {
  const rows = [];
  let maxColCount = 0;
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rm;

  while ((rm = rowRegex.exec(sheetXml)) !== null) {
    const rowBody = rm[1];
    const rowCells = [];
    let fallbackCol = 0;

    const cellRegex = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm;
    while ((cm = cellRegex.exec(rowBody)) !== null) {
      const attrs = parseAttributes(cm[1]);
      const body = cm[2] || "";
      const colIdx = attrs.r ? colRefToIndex(attrs.r) : fallbackCol;
      fallbackCol = colIdx + 1;
      if (colIdx < 0) continue;

      let value = "";
      const cellType = attrs.t || "";

      if (cellType === "inlineStr") {
        const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let tm;
        while ((tm = tRegex.exec(body)) !== null) {
          value += decodeXmlEntities(tm[1]);
        }
      } else {
        const vMatch = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        const rawV = vMatch ? decodeXmlEntities(vMatch[1]) : "";
        if (cellType === "s") {
          const sIdx = Number(rawV);
          value = Number.isInteger(sIdx) && sharedStrings[sIdx] !== undefined ? sharedStrings[sIdx] : "";
        } else if (cellType === "b") {
          value = rawV === "1" ? "1" : "0";
        } else if (cellType === "str" || cellType === "e") {
          value = rawV;
        } else if (rawV !== "" && attrs.s !== undefined && dateStyleIds.has(Number(attrs.s))) {
          value = excelSerialToIsoDate(rawV);
        } else {
          value = rawV;
        }
      }

      value = String(value || "").trim();
      while (rowCells.length <= colIdx) rowCells.push("");
      rowCells[colIdx] = value;
      if (rowCells.length > maxColCount) maxColCount = rowCells.length;
    }

    if (rowCells.some((c) => c !== "")) {
      rows.push(rowCells);
    }
  }

  return rows.map((r) => {
    const padded = r.slice();
    while (padded.length < maxColCount) padded.push("");
    return padded;
  });
}

function getOrderedSheetDescriptors(entries) {
  const wbXml = entries.get("xl/workbook.xml")?.toString("utf8") || "";
  const relsXml = entries.get("xl/_rels/workbook.xml.rels")?.toString("utf8") || "";

  const relTargetById = new Map();
  const relRe = /<Relationship\b([^>]*)\/?>/g;
  let relM;
  while ((relM = relRe.exec(relsXml)) !== null) {
    const attrs = parseAttributes(relM[1]);
    if (attrs.Id && attrs.Target) {
      let target = attrs.Target.replace(/\\/g, "/").replace(/^\/+/, "");
      if (!target.startsWith("xl/")) target = `xl/${target}`;
      relTargetById.set(attrs.Id, target);
    }
  }

  const ordered = [];
  const sheetRe = /<sheet\b([^>]*)\/?>/g;
  let shM;
  while ((shM = sheetRe.exec(wbXml)) !== null) {
    const attrs = parseAttributes(shM[1]);
    const rId = attrs["r:id"];
    const path = rId ? relTargetById.get(rId) : null;
    if (path && entries.has(path)) {
      ordered.push({
        name: decodeXmlEntities(attrs.name || `Sheet ${ordered.length + 1}`),
        path,
      });
    }
  }

  if (ordered.length > 0) return ordered;

  // Fallback: discover xl/worksheets/sheet*.xml in numeric order
  return Array.from(entries.keys())
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((path, idx) => ({ name: `Sheet ${idx + 1}`, path }));
}

function parseXlsxBuffer(buffer) {
  const entries = extractZipEntries(buffer);
  const sharedStrings = parseSharedStrings(entries.get("xl/sharedStrings.xml")?.toString("utf8") || "");
  const dateStyleIds = parseDateStyleIndices(entries.get("xl/styles.xml")?.toString("utf8") || "");
  const descriptors = getOrderedSheetDescriptors(entries);

  const sheets = [];
  for (const desc of descriptors) {
    const sheetXml = entries.get(desc.path)?.toString("utf8") || "";
    const matrix = parseWorksheetMatrix(sheetXml, sharedStrings, dateStyleIds);
    if (matrix.length > 0) {
      sheets.push({ name: desc.name, matrix });
    }
  }

  if (sheets.length === 0) {
    throw new Error("ไม่พบข้อมูลตารางในไฟล์ .xlsx ที่เลือก");
  }

  return { sheets };
}

/**
 * Helper to create minimal valid .xlsx ZIP buffer (useful for tests & templates).
 */
function buildZipArchive(fileMap) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const [name, content] of Object.entries(fileMap)) {
    const nameBuf = Buffer.from(name, "utf8");
    const rawBuf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), "utf8");
    const compressedBuf = zlib.deflateRawSync(rawBuf);
    const sum = crc32(rawBuf);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0, 6);
    localHdr.writeUInt16LE(8, 8);
    localHdr.writeUInt32LE(sum, 14);
    localHdr.writeUInt32LE(compressedBuf.length, 18);
    localHdr.writeUInt32LE(rawBuf.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);

    localParts.push(localHdr, nameBuf, compressedBuf);

    const cdHdr = Buffer.alloc(46);
    cdHdr.writeUInt32LE(0x02014b50, 0);
    cdHdr.writeUInt16LE(20, 4);
    cdHdr.writeUInt16LE(20, 6);
    cdHdr.writeUInt16LE(0, 8);
    cdHdr.writeUInt16LE(8, 10);
    cdHdr.writeUInt32LE(sum, 16);
    cdHdr.writeUInt32LE(compressedBuf.length, 20);
    cdHdr.writeUInt32LE(rawBuf.length, 24);
    cdHdr.writeUInt16LE(nameBuf.length, 28);
    cdHdr.writeUInt32LE(offset, 42);

    centralParts.push(cdHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + compressedBuf.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const entryCount = Object.keys(fileMap).length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entryCount, 8);
  eocd.writeUInt16LE(entryCount, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

module.exports = {
  parseXlsxBuffer,
  buildZipArchive,
};
