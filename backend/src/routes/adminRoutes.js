const express = require('express');
const adminController = require('../controllers/adminController');
const { createAdminAccessGuard } = require('../middlewares/requireAdminAccess');

const router = express.Router();

const requireAdminRead = createAdminAccessGuard({ requireWrite: false });
const requireAdminWrite = createAdminAccessGuard({ requireWrite: true });

router.get('/overview', requireAdminRead, adminController.getOverview);
router.get('/roles-matrix', requireAdminRead, adminController.getRolesMatrix);
router.get('/audit-trails', requireAdminRead, adminController.listAuditTrails);

router.post('/demo/seed', requireAdminWrite, adminController.seedDemo);
router.post('/demo/reset', requireAdminWrite, adminController.resetDemo);
router.post('/requests/bulk-triage', requireAdminWrite, adminController.bulkTriage);
router.post('/requests/:id/advance', requireAdminWrite, adminController.advanceRequest);

module.exports = router;
