const express = require('express');
const dbViewerController = require('../controllers/dbViewerController');

const router = express.Router();

// Static UI shell
router.get('/', dbViewerController.getViewerHtml);
router.get('/styles.css', dbViewerController.getViewerCss);
router.get('/app.js', dbViewerController.getViewerJs);

// DB Viewer session authentication
router.get('/api/auth/me', dbViewerController.dbAuthMe);
router.post('/api/auth/login', dbViewerController.dbLogin);
router.post('/api/auth/logout', dbViewerController.dbLogout);
router.post('/api/auth/change-password', dbViewerController.dbChangePassword);

// Protected database management APIs (IT_OFFICER / IT_MANAGER)
router.get('/api/lookups', dbViewerController.requireDbAuth, dbViewerController.getLookups);
router.get('/api/dashboard', dbViewerController.requireDbAuth, dbViewerController.getDashboardSummary);
router.get('/api/notifications', dbViewerController.requireDbAuth, dbViewerController.getNotifications);
router.post('/api/messages/:id/report-status', dbViewerController.requireDbAuth, dbViewerController.reportMessageStatus);
router.post('/api/requests/:id/report-status', dbViewerController.requireDbAuth, dbViewerController.reportRequestStatus);
router.get('/api/tables', dbViewerController.requireDbAuth, dbViewerController.listTables);
router.get('/api/backup', dbViewerController.requireDbAuth, dbViewerController.downloadBackup);
router.get('/api/tables/:table', dbViewerController.requireDbAuth, dbViewerController.getTableData);
router.post('/api/parse-xlsx', dbViewerController.requireDbAuth, dbViewerController.parseXlsxUpload);
router.post('/api/tables/:table/import', dbViewerController.requireDbAuth, dbViewerController.importRows);
router.post('/api/tables/:table/rows', dbViewerController.requireDbAuth, dbViewerController.insertRow);
router.put('/api/tables/:table/rows/:pk', dbViewerController.requireDbAuth, dbViewerController.updateRow);
router.delete('/api/tables/:table/rows/:pk', dbViewerController.requireDbAuth, dbViewerController.deleteRow);

module.exports = router;
