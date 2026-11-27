const routineService = require('../services/routineService');

async function getLogs(req, res, next) {
  try {
    const { formCode, startDate, endDate, search, limit, offset } = req.query;
    const result = await routineService.listLogs({
      formCode,
      startDate,
      endDate,
      search,
      limit,
      offset,
    });
    res.json({
      success: true,
      data: result.items,
      total: result.total,
    });
  } catch (err) {
    next(err);
  }
}

async function getSummary(_req, res, next) {
  try {
    const summary = await routineService.getLogSummary();
    res.json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
}

async function createLog(req, res, next) {
  try {
    const created = await routineService.createLog(req.body, req.user);
    res.status(201).json({
      success: true,
      data: created,
      message: 'บันทึกงานประจำสำเร็จ',
    });
  } catch (err) {
    next(err);
  }
}

async function updateLog(req, res, next) {
  try {
    const id = req.params.id;
    const updated = await routineService.updateLog(id, req.body);
    res.json({
      success: true,
      data: updated,
      message: 'อัปเดตบันทึกงานประจำสำเร็จ',
    });
  } catch (err) {
    next(err);
  }
}

async function deleteLog(req, res, next) {
  try {
    const id = req.params.id;
    await routineService.deleteLog(id);
    res.json({
      success: true,
      message: 'ลบบันทึกสำเร็จ',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getLogs,
  getSummary,
  createLog,
  updateLog,
  deleteLog,
};
