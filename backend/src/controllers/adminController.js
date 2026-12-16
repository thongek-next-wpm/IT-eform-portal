const adminShowcaseService = require('../services/adminShowcaseService');
const auditService = require('../services/auditService');

async function getOverview(_req, res) {
  const data = await adminShowcaseService.getOverview();
  res.json({ success: true, data });
}

async function getRolesMatrix(req, res) {
  const data = await adminShowcaseService.getRolesMatrix(req.actor, req.user);
  res.json({ success: true, data });
}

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

async function seedDemo(req, res) {
  const data = await adminShowcaseService.seedDemoScenario(
    req.body?.scenario,
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function resetDemo(req, res) {
  const data = await adminShowcaseService.resetDemoData(req.actor, req.requestMeta);
  res.json({ success: true, data });
}

async function advanceRequest(req, res) {
  const data = await adminShowcaseService.advanceRequestStep(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function bulkTriage(req, res) {
  const data = await adminShowcaseService.bulkTriageRequests(
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

module.exports = {
  getOverview,
  getRolesMatrix,
  listAuditTrails,
  seedDemo,
  resetDemo,
  advanceRequest,
  bulkTriage,
};
