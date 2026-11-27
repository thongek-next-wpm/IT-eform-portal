const express = require('express');
const auditController = require('../controllers/auditController');
const { createItDepartmentGuard } = require('../middlewares/requireItAccess');

const router = express.Router();
const guardItIfIdentified = createItDepartmentGuard({ requireIdentity: false });

router.get('/', guardItIfIdentified, auditController.listAuditTrails);

module.exports = router;
