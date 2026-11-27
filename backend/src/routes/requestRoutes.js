const express = require('express');
const requestController = require('../controllers/requestController');
const auditController = require('../controllers/auditController');

const router = express.Router();

router.get('/summary', auditController.getDashboardSummary);
router.get('/', requestController.listRequests);
router.post('/', requestController.createRequest);
router.get('/:id', requestController.getRequestById);
router.put('/:id', requestController.updateRequest);
router.delete('/:id', requestController.deleteDraftRequest);
router.post('/:id/submit', requestController.submitRequest);
router.post('/:id/approve', requestController.approveRequest);
router.post('/:id/reject', requestController.rejectRequest);
router.post('/:id/print-export', requestController.recordPrintExport);

module.exports = router;
