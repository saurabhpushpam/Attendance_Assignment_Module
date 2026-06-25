const attendanceRepository = require('../repositories/attendance.repository');
const rulesRepository = require('../repositories/rules.repository');
const { calculateWorkingHours, calculateStatus } = require('../utils/attendance.util');
const { createAuditLog, ACTIONS, ENTITIES } = require('../middlewares/audit.middleware');

class AttendanceService {
  async clockIn(userId, ipAddress) {
    const today = new Date().toISOString().split('T')[0];
    const existing = await attendanceRepository.findByUserAndDate(userId, today);

    if (existing && existing.clock_in) {
      if (existing.clock_out) {
        throw { statusCode: 400, message: 'Already clocked in and out today. Use correction request to modify.' };
      }
      throw { statusCode: 400, message: 'Already clocked in. Please clock out first.' };
    }

    const rules = await rulesRepository.getRules();
    const clockIn = new Date();
    const status = calculateStatus(clockIn, null, rules);

    const record = await attendanceRepository.upsert(userId, today, {
      clock_in: clockIn,
      status,
      is_manual: false,
    });

    await createAuditLog({
      userId,
      action: ACTIONS.CLOCK_IN,
      entity: ENTITIES.ATTENDANCE,
      entityId: record.id,
      newData: { clock_in: clockIn, date: today },
      ipAddress,
    });

    return record;
  }

  async clockOut(userId, ipAddress) {
    const today = new Date().toISOString().split('T')[0];
    const existing = await attendanceRepository.findByUserAndDate(userId, today);

    if (!existing || !existing.clock_in) {
      throw { statusCode: 400, message: 'Cannot clock out without clocking in first.' };
    }

    if (existing.clock_out) {
      throw { statusCode: 400, message: 'Already clocked out today.' };
    }

    const rules = await rulesRepository.getRules();
    const clockOut = new Date();
    const workingHours = calculateWorkingHours(existing.clock_in, clockOut);
    const status = calculateStatus(existing.clock_in, clockOut, rules);

    const record = await attendanceRepository.update(existing.id, {
      clock_out: clockOut,
      working_hours: workingHours,
      status,
    });

    await createAuditLog({
      userId,
      action: ACTIONS.CLOCK_OUT,
      entity: ENTITIES.ATTENDANCE,
      entityId: record.id,
      newData: { clock_out: clockOut, working_hours: workingHours, status },
      ipAddress,
    });

    return record;
  }

  async getToday(userId) {
    const today = new Date().toISOString().split('T')[0];
    const record = await attendanceRepository.findByUserAndDate(userId, today);
    return record || { date: today, status: 'absent', clock_in: null, clock_out: null, working_hours: 0 };
  }

  async getHistory(userId, query, userRole) {
    const allUsers = userRole === 'admin' || userRole === 'hr';
    return attendanceRepository.findHistory({ userId, ...query, allUsers });
  }

  async exportCsv(userId, query, userRole) {
    const allUsers = userRole === 'admin' || userRole === 'hr';
    return attendanceRepository.findAllForExport({ userId, ...query, allUsers });
  }

  async getDashboardStats() {
    return attendanceRepository.getDashboardStats();
  }

  async getWeeklyStats(userId) {
    return attendanceRepository.getWeeklyStats(userId);
  }
}

module.exports = new AttendanceService();
