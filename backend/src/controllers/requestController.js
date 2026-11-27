const requestService = require('../services/requestService');

async function listRequests(req, res) {
  const { items, total } = await requestService.listRequests({
    formCode: req.query.formCode,
    status: req.query.status,
    department: req.query.department,
    departmentId: req.query.departmentId,
    requesterId: req.query.requesterId,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
    includeDetails: req.query.includeDetails,
  });

  res.json({
    success: true,
    data: items,
    meta: {
      total,
      page: Number.parseInt(req.query.page || '1', 10) || 1,
      limit: Number.parseInt(req.query.limit || '100', 10) || 100,
    },
  });
}

async function getRequestById(req, res) {
  const data = await requestService.getRequestById(req.params.id);
  res.json({ success: true, data });
}

async function createRequest(req, res) {
  const data = await requestService.createRequest(req.body || {}, req.actor, req.requestMeta);
  res.status(201).json({ success: true, data });
}

async function updateRequest(req, res) {
  const data = await requestService.updateRequest(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function submitRequest(req, res) {
  const data = await requestService.submitRequest(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function approveRequest(req, res) {
  const data = await requestService.approveRequest(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function rejectRequest(req, res) {
  const data = await requestService.rejectRequest(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

async function deleteDraftRequest(req, res) {
  const data = await requestService.deleteDraftRequest(req.params.id, req.actor, req.requestMeta);
  res.json({ success: true, data });
}

async function recordPrintExport(req, res) {
  const data = await requestService.recordPrintExport(req.params.id, req.actor, req.requestMeta);
  res.json({ success: true, data });
}

module.exports = {
  listRequests,
  getRequestById,
  createRequest,
  updateRequest,
  submitRequest,
  approveRequest,
  rejectRequest,
  deleteDraftRequest,
  recordPrintExport,
};
