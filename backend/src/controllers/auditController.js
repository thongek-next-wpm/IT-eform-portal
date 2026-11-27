const auditService = require('../services/auditService');

async function listAuditTrails(req, res) {
  const data = await auditService.listAuditTrails({
    requestId: req.query.requestId,
    actionType: req.query.actionType,
    actorEmpId: req.query.actorEmpId,
    limit: req.query.limit,
    offset: req.query.offset,
  });
  res.json({ success: true, data });
}

async function getDashboardSummary(_req, res) {
  const data = await auditService.getDashboardSummary();
  res.json({ success: true, data });
}

module.exports = {
  listAuditTrails,
  getDashboardSummary,
};
