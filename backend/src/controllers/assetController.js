const assetService = require("../services/assetService");

async function listAssets(req, res) {
  const data = await assetService.listAssets({
    status: req.query.status,
    deviceType: req.query.deviceType,
    departmentId: req.query.departmentId,
    holderEmpId: req.query.holderEmpId,
    search: req.query.search,
  });
  res.json({ success: true, data });
}

async function getAsset(req, res) {
  const data = await assetService.getAsset(req.params.id);
  res.json({ success: true, data });
}

async function createAsset(req, res) {
  const data = await assetService.createAsset(
    req.body || {},
    req.actor,
    req.requestMeta,
  );
  res.status(201).json({ success: true, data });
}

async function updateAsset(req, res) {
  const data = await assetService.updateAsset(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta,
  );
  res.json({ success: true, data });
}

async function deleteAsset(req, res) {
  const data = await assetService.deleteAsset(
    req.params.id,
    req.actor,
    req.requestMeta,
  );
  res.json({ success: true, data });
}

module.exports = {
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
};
