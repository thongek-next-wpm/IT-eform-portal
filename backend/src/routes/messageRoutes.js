const express = require('express');
const messageController = require('../controllers/messageController');
const { createItDepartmentGuard } = require('../middlewares/requireItAccess');

const router = express.Router();
const guardItIfIdentified = createItDepartmentGuard({ requireIdentity: false });

router.get('/my', messageController.listMyMessages);
router.get('/guest/:id', messageController.getGuestMessage);
router.post('/guest/:id/reply', messageController.replyGuestMessage);
router.get('/', guardItIfIdentified, messageController.listMessages);
router.post('/', messageController.createMessage);
router.post('/:id/reply', messageController.replyToMessage);
router.patch('/:id', guardItIfIdentified, messageController.updateMessage);
router.delete('/:id', guardItIfIdentified, messageController.deleteMessage);

module.exports = router;
