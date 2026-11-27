const masterService = require('../services/masterService');

async function getBootstrap(_req, res) {
  const data = await masterService.getBootstrapData();
  res.json({ success: true, data });
}

async function listDepartments(_req, res) {
  const data = await masterService.listDepartments();
  res.json({ success: true, data });
}

async function createDepartment(req, res) {
  const data = await masterService.createDepartment(req.body || {});
  res.status(201).json({ success: true, data });
}

async function listRoles(_req, res) {
  const data = await masterService.listRoles();
  res.json({ success: true, data });
}

async function listEmployees(req, res) {
  const data = await masterService.listEmployees({
    departmentId: req.query.departmentId,
    roleCode: req.query.roleCode,
    active: req.query.active,
    accountStatus: req.query.accountStatus,
    search: req.query.search,
  });
  res.json({ success: true, data });
}

async function getEmployee(req, res) {
  const data = await masterService.getEmployee(req.params.id);
  res.json({ success: true, data });
}

async function createEmployee(req, res) {
  const data = await masterService.createEmployee(req.body || {}, req.actor, req.requestMeta);
  res.status(201).json({ success: true, data });
}

async function updateEmployee(req, res) {
  const data = await masterService.updateEmployee(
    req.params.id,
    req.body || {},
    req.actor,
    req.requestMeta
  );
  res.json({ success: true, data });
}

module.exports = {
  getBootstrap,
  listDepartments,
  createDepartment,
  listRoles,
  listEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
};
