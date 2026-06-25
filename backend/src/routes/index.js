const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const attendanceRoutes = require('./attendance.routes');
const correctionRoutes = require('./correction.routes');
const rulesRoutes = require('./rules.routes');
const auditLogRoutes = require('./auditLog.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/corrections', correctionRoutes);
router.use('/rules', rulesRoutes);
router.use('/audit-logs', auditLogRoutes);

module.exports = router;
