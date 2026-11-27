const express = require('express');
const router = express.Router();
const routineController = require('../controllers/routineController');
const { createItDepartmentGuard } = require('../middlewares/requireItAccess');

const requireItAccess = createItDepartmentGuard({ requireIdentity: true });

router.use(requireItAccess);
router.get('/summary', routineController.getSummary);
router.get('/', routineController.getLogs);
router.get('/logs', routineController.getLogs);
router.post('/', routineController.createLog);
router.post('/logs', routineController.createLog);
router.put('/:id', routineController.updateLog);
router.put('/logs/:id', routineController.updateLog);
router.delete('/:id', routineController.deleteLog);
router.delete('/logs/:id', routineController.deleteLog);

module.exports = router;
