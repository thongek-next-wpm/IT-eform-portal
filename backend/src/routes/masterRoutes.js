const express = require('express');
const masterController = require('../controllers/masterController');

const router = express.Router();

router.get('/master/bootstrap', masterController.getBootstrap);
router.get('/departments', masterController.listDepartments);
router.post('/departments', masterController.createDepartment);
router.get('/roles', masterController.listRoles);
router.get('/employees', masterController.listEmployees);
router.get('/employees/:id', masterController.getEmployee);
router.post('/employees', masterController.createEmployee);
router.put('/employees/:id', masterController.updateEmployee);

module.exports = router;
