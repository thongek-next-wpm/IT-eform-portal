const { query, getDialect } = require('../config/db');
const masterRepo = require('../repositories/masterRepo');
const { isItEmployeeRecord } = require('../middlewares/requireItAccess');
const { signAuthToken, verifyAuthToken } = require('../utils/token');

function parseChatReplies(itNote, defaultSender = 'เจ้าหน้าที่ IT', defaultTime = null) {
  if (!itNote || !String(itNote).trim()) return [];
  const raw = String(itNote).trim();
  if (raw.startsWith('[') && raw.endsWith(']')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item, idx) => ({
          id: item?.id || `reply-${idx + 1}`,
          text: String(item?.text || '').trim(),
          sender: String(item?.sender || defaultSender || 'เจ้าหน้าที่ IT').trim(),
          senderRole: String(item?.senderRole || 'IT').toUpperCase() === 'USER' ? 'USER' : 'IT',
          createdAt: item?.createdAt || defaultTime || new Date().toISOString(),
          ...(item?.formCode ? { formCode: String(item.formCode).trim() } : {}),
          ...(item?.formTitle ? { formTitle: String(item.formTitle).trim() } : {}),
        }));
      }
    } catch (_e) {
      // fall through
    }
  }
  return [
    {
      id: 'legacy-1',
      text: raw,
      sender: defaultSender || 'เจ้าหน้าที่ IT',
      senderRole: 'IT',
      createdAt: defaultTime || new Date().toISOString(),
    },
  ];
}

function mapMessageRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    category: row.category,
    senderName: row.sender_name,
    empCode: row.emp_code,
    department: row.department,
    phone: row.phone,
    email: row.email,
    message: row.message,
    status: row.status,
    itNote: row.it_note || '',
    resolvedBy: row.resolved_by || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function listMessages(req, res, next) {
  try {
    const orderExpr = getDialect() === 'sqlite' ? 'datetime(created_at) DESC' : 'created_at DESC';
    const rows = await query(
      `SELECT * FROM it_helpdesk_messages WHERE COALESCE(is_archived, 0) = 0 ORDER BY ${orderExpr}`
    );
    res.json({ success: true, data: rows.map(mapMessageRow) });
  } catch (err) {
    next(err);
  }
}

async function listMyMessages(req, res, next) {
  try {
    const empCode = String(req.actor?.empCode || req.actor?.empId || '').trim();
    if (!empCode) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบเพื่อดูประวัติแชทของคุณ' },
      });
    }

    const orderExpr = getDialect() === 'sqlite' ? 'datetime(created_at) DESC' : 'created_at DESC';
    const rows = await query(
      `SELECT * FROM it_helpdesk_messages WHERE emp_code = ? AND COALESCE(is_archived, 0) = 0 ORDER BY ${orderExpr}`,
      [empCode]
    );
    res.json({ success: true, data: rows.map(mapMessageRow) });
  } catch (err) {
    next(err);
  }
}

async function createMessage(req, res, next) {
  try {
    const body = req.body || {};
    const id = `MSG-${Date.now().toString().slice(-6)}`;
    const category = body.category || 'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)';
    const senderName = String(body.senderName || '').trim();
    const empCode =
      (body.empCode ? String(body.empCode).trim() : null) ||
      (req.actor?.empCode ? String(req.actor.empCode).trim() : null);
    const department = body.department ? String(body.department).trim() : null;
    const phone = body.phone ? String(body.phone).trim() : null;
    const email = body.email ? String(body.email).trim() : null;
    const message = String(body.message || '').trim();

    if (!senderName || !message) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุชื่อผู้ส่งและข้อความ' },
      });
    }

    await query(
      `INSERT INTO it_helpdesk_messages (
        id, category, sender_name, emp_code, department, phone, email, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
      [id, category, senderName, empCode, department, phone, email, message]
    );

    const [created] = await query(
      'SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1',
      [id]
    );
    const guestToken = signAuthToken(
      { scope: 'guest_chat', messageId: id },
      { expiresInSeconds: 7 * 24 * 3600 }
    );
    res.status(201).json({
      success: true,
      data: {
        ...mapMessageRow(created),
        guestToken,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateMessage(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const sets = [];
    const params = [];

    if (body.status !== undefined) {
      sets.push('status = ?');
      params.push(String(body.status).toUpperCase());
    }
    if (body.itNote !== undefined) {
      sets.push('it_note = ?');
      params.push(String(body.itNote));
    }
    if (body.resolvedBy !== undefined) {
      sets.push('resolved_by = ?');
      params.push(String(body.resolvedBy));
    }

    if (sets.length > 0) {
      sets.push("updated_at = datetime('now', 'localtime')");
      params.push(id);
      await query(
        `UPDATE it_helpdesk_messages SET ${sets.join(', ')} WHERE id = ?`,
        params
      );
    }

    const rows = await query(
      'SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1',
      [id]
    );
    if (!rows || rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'ไม่พบข้อความที่ระบุ' },
      });
    }

    res.json({ success: true, data: mapMessageRow(rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function replyToMessage(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const text = String(body.text || body.message || '').trim();
    if (!text) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'กรุณาระบุข้อความตอบกลับ' },
      });
    }

    const existingRows = await query(
      'SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1',
      [id]
    );
    if (!existingRows || existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'ไม่พบข้อความที่ระบุ' },
      });
    }

    const row = existingRows[0];
    const actorCode = String(req.actor?.empCode || req.actor?.empId || '').trim();
    if (!actorCode) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'กรุณาเข้าสู่ระบบก่อนตอบแชท' },
      });
    }

    const emp = await masterRepo.findEmployeeByCode(actorCode);
    const isIt = isItEmployeeRecord(emp);
    const isOwner = row.emp_code && String(row.emp_code).trim() === actorCode;
    if (!isIt && !isOwner) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'คุณไม่มีสิทธิ์ตอบกลับข้อความของผู้อื่น' },
      });
    }

    const senderDisplay =
      (body.sender && String(body.sender).trim()) ||
      (emp
        ? `${emp.title || ''}${emp.first_name_th || ''} ${emp.last_name_th || ''}`.trim() || emp.emp_code
        : row.sender_name || actorCode);

    const replies = parseChatReplies(row.it_note, row.resolved_by, row.updated_at);
    replies.push({
      id: Date.now(),
      text,
      sender: senderDisplay,
      senderRole: isIt ? 'IT' : 'USER',
      createdAt: new Date().toISOString(),
    });

    let nextStatus = String(row.status || 'NEW').toUpperCase();
    if (isIt) {
      const requestedStatus = body.status ? String(body.status).toUpperCase() : '';
      if (['NEW', 'IN_PROGRESS', 'RESOLVED'].includes(requestedStatus)) {
        nextStatus = requestedStatus;
      } else if (nextStatus === 'NEW') {
        nextStatus = 'IN_PROGRESS';
      }
    } else if (nextStatus === 'RESOLVED') {
      nextStatus = 'IN_PROGRESS';
    }

    const updatedAtExpr = getDialect() === 'sqlite' ? "datetime('now', 'localtime')" : 'NOW()';
    const nextResolvedBy = isIt ? senderDisplay : row.resolved_by || null;
    await query(
      `UPDATE it_helpdesk_messages
       SET status = ?, it_note = ?, resolved_by = ?, updated_at = ${updatedAtExpr}
       WHERE id = ?`,
      [nextStatus, JSON.stringify(replies), nextResolvedBy, id]
    );

    const updated = await query('SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1', [id]);
    res.json({ success: true, data: mapMessageRow(updated[0]) });
  } catch (err) {
    next(err);
  }
}

async function deleteMessage(req, res, next) {
  try {
    const { id } = req.params;
    const updatedAtExpr = getDialect() === 'sqlite' ? "datetime('now')" : 'NOW()';
    await query(
      `UPDATE it_helpdesk_messages
       SET is_archived = 1, archived_at = ${updatedAtExpr}, updated_at = ${updatedAtExpr}
       WHERE id = ?`,
      [id]
    );
    res.json({ success: true, data: { id, archived: true, deleted: false } });
  } catch (err) {
    next(err);
  }
}

function verifyGuestChatAccess(req, id) {
  const token =
    req.get('x-guest-token') ||
    req.query?.token ||
    req.body?.guestToken ||
    '';
  const claims = verifyAuthToken(String(token || '').trim());
  return Boolean(claims && claims.scope === 'guest_chat' && claims.messageId === id);
}

async function getGuestMessage(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id || !verifyGuestChatAccess(req, id)) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'ไม่มีสิทธิ์เข้าถึงห้องแชทนี้' },
      });
    }

    const rows = await query('SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1', [id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'ไม่พบห้องแชทนี้แล้ว' },
      });
    }

    res.json({ success: true, data: mapMessageRow(rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function replyGuestMessage(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id || !verifyGuestChatAccess(req, id)) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'ไม่มีสิทธิ์ส่งข้อความในห้องแชทนี้' },
      });
    }

    const body = req.body || {};
    const text = String(body.text || body.message || '').trim();
    if (!text) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'กรุณาพิมพ์ข้อความ' },
      });
    }

    const rows = await query('SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1', [id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'ไม่พบห้องแชทนี้แล้ว' },
      });
    }

    const row = rows[0];
    const replies = parseChatReplies(row.it_note, row.resolved_by, row.updated_at);
    replies.push({
      id: Date.now(),
      text,
      sender: row.sender_name || 'ผู้ติดต่อ',
      senderRole: 'USER',
      createdAt: new Date().toISOString(),
    });

    const nextStatus = String(row.status || 'NEW').toUpperCase() === 'RESOLVED' ? 'IN_PROGRESS' : row.status;
    const updatedAtExpr = getDialect() === 'sqlite' ? "datetime('now', 'localtime')" : 'NOW()';
    await query(
      `UPDATE it_helpdesk_messages
       SET status = ?, it_note = ?, updated_at = ${updatedAtExpr}
       WHERE id = ?`,
      [nextStatus, JSON.stringify(replies), id]
    );

    const updated = await query('SELECT * FROM it_helpdesk_messages WHERE id = ? LIMIT 1', [id]);
    res.json({ success: true, data: mapMessageRow(updated[0]) });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMessages,
  listMyMessages,
  createMessage,
  updateMessage,
  replyToMessage,
  deleteMessage,
  getGuestMessage,
  replyGuestMessage,
};
