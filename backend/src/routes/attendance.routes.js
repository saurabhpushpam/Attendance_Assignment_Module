const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Attendance tracking endpoints
 */

// Employee clock in/out
router.post('/clock-in', authenticate, attendanceController.clockIn);
router.post('/clock-out', authenticate, attendanceController.clockOut);

// Any authenticated user - own data
router.get('/today', authenticate, attendanceController.getToday);
router.get('/history', authenticate, attendanceController.getHistory);
router.get('/export', authenticate, attendanceController.exportCsv);

// Any authenticated user - dashboard stats
router.get('/dashboard-stats', authenticate, attendanceController.getDashboardStats);

module.exports = router;
