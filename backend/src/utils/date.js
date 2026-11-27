function todayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function currentBuddhistYear() {
  return new Date().getFullYear() + 543;
}

function toMysqlDate(value, fallback = null) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return fallback;
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(value).trim();
  if (!str) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const isoPrefix = str.match(/^(\d{4}-\d{2}-\d{2})T/);
  if (isoPrefix) return isoPrefix[1];
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return fallback;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toBool(value, defaultVal = false) {
  if (value === undefined || value === null || value === '') return defaultVal;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
  if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  return defaultVal;
}

function toNullableBool(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
  if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  return null;
}

function toIntOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number.parseInt(String(value).replace(/,/g, '').trim(), 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function toDecimal(value, defaultVal = 0) {
  if (value === undefined || value === null || value === '') return defaultVal;
  const cleaned = String(value).replace(/,/g, '').trim();
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? Number(parsed.toFixed(2)) : defaultVal;
}

function toTimestampIso(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

module.exports = {
  todayDateString,
  currentBuddhistYear,
  toMysqlDate,
  toBool,
  toNullableBool,
  toIntOrNull,
  toDecimal,
  toTimestampIso,
};
