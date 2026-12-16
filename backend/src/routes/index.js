const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./auth');
const messageRoutes = require('./messageRoutes');
const routineRoutes = require('./routineRoutes');
const masterRoutes = require('./masterRoutes');
const assetRoutes = require('./assetRoutes');
const requestRoutes = require('./requestRoutes');
const auditRoutes = require('./auditRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/messages', messageRoutes);
router.use('/routine', routineRoutes);
router.use('/', masterRoutes);
router.use('/assets', assetRoutes);
router.use('/requests', requestRoutes);
router.use('/audit-trails', auditRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
