const attendanceService = require('../services/attendance.service');
const { sendSuccess, sendPaginated } = require('../utils/response.util');
const { exportAttendanceCsv } = require('../utils/csvExport.util');

class AttendanceController {
  /**
   * @swagger
   * /api/attendance/clock-in:
   *   post:
   *     tags: [Attendance]
   *     summary: Clock in for today (Employee)
   *     responses:
   *       200:
   *         description: Clock in successful
   *       400:
   *         description: Already clocked in
   */
  async clockIn(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const record = await attendanceService.clockIn(req.user.id, ipAddress);
      return sendSuccess(res, record, 'Clocked in successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/attendance/clock-out:
   *   post:
   *     tags: [Attendance]
   *     summary: Clock out for today (Employee)
   */
  async clockOut(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const record = await attendanceService.clockOut(req.user.id, ipAddress);
      return sendSuccess(res, record, 'Clocked out successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/attendance/today:
   *   get:
   *     tags: [Attendance]
   *     summary: Get today's attendance record
   */
  async getToday(req, res, next) {
    try {
      const record = await attendanceService.getToday(req.user.id);
      return sendSuccess(res, record, "Today's attendance fetched");
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/attendance/history:
   *   get:
   *     tags: [Attendance]
   *     summary: Get attendance history with filters and pagination
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer }
   *       - in: query
   *         name: limit
   *         schema: { type: integer }
   *       - in: query
   *         name: startDate
   *         schema: { type: string, format: date }
   *       - in: query
   *         name: endDate
   *         schema: { type: string, format: date }
   *       - in: query
   *         name: status
   *         schema: { type: string, enum: [present, absent, late, half_day] }
   */
  async getHistory(req, res, next) {
    try {
      const { page = 1, limit = 10, startDate, endDate, status } = req.query;
      const result = await attendanceService.getHistory(
        req.user.id,
        { page: parseInt(page), limit: parseInt(limit), startDate, endDate, status },
        req.user.role
      );
      return sendPaginated(res, result.records, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/attendance/export:
   *   get:
   *     tags: [Attendance]
   *     summary: Export attendance to CSV
   */
  async exportCsv(req, res, next) {
    try {
      const { startDate, endDate, status } = req.query;
      const records = await attendanceService.exportCsv(
        req.user.id,
        { startDate, endDate, status },
        req.user.role
      );
      exportAttendanceCsv(res, records, `attendance_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/attendance/dashboard-stats:
   *   get:
   *     tags: [Attendance]
   *     summary: Get today's attendance statistics (Admin/HR)
   */
  async getDashboardStats(req, res, next) {
    try {
      const isAdminOrHr = ['admin', 'hr'].includes(req.user.role);
      const [todayStats, weeklyStats] = await Promise.all([
        isAdminOrHr ? attendanceService.getDashboardStats() : Promise.resolve({}),
        attendanceService.getWeeklyStats(req.user.id),
      ]);

      return sendSuccess(
        res,
        { today: isAdminOrHr ? todayStats : {}, weekly: weeklyStats },
        'Dashboard stats fetched'
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AttendanceController();
