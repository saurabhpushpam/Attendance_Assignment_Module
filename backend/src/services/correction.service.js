const correctionRepository = require('../repositories/correction.repository');
const attendanceRepository = require('../repositories/attendance.repository');
const rulesRepository = require('../repositories/rules.repository');
const { calculateWorkingHours, calculateStatus } = require('../utils/attendance.util');
const { createAuditLog, ACTIONS, ENTITIES } = require('../middlewares/audit.middleware');

class CorrectionService {
  async createCorrection(userId, data, ipAddress) {
    // Validate: cannot request future date
    const today = new Date().toISOString().split('T')[0];
    if (data.attendance_date > today) {
      throw { statusCode: 400, message: 'Cannot submit correction request for a future date.' };
    }

    // Check duplicate pending request
    const existing = await correctionRepository.findPendingByUserAndDate(
      userId,
      data.attendance_date
    );
    if (existing) {
      throw {
        statusCode: 409,
        message: 'A pending correction request already exists for this date.',
      };
    }

    const correction = await correctionRepository.create({
      user_id: userId,
      ...data,
    });

    await createAuditLog({
      userId,
      action: ACTIONS.CORRECTION_CREATED,
      entity: ENTITIES.CORRECTION,
      entityId: correction.id,
      newData: { attendance_date: data.attendance_date, reason: data.reason },
      ipAddress,
    });

    return correctionRepository.findById(correction.id);
  }

  async getCorrections(userId, userRole, query) {
    const allUsers = userRole === 'admin' || userRole === 'hr';
    return correctionRepository.findAll({ userId, ...query, allUsers });
  }

  async getCorrectionById(id, userId, userRole) {
    const correction = await correctionRepository.findById(id);
    if (!correction) throw { statusCode: 404, message: 'Correction request not found' };

    // Employees can only see their own
    if (userRole === 'employee' && correction.user_id !== userId) {
      throw { statusCode: 403, message: 'Access denied' };
    }

    return correction;
  }

  async reviewCorrection(id, reviewerId, { status, rejection_reason }, ipAddress) {
    const correction = await correctionRepository.findById(id);
    if (!correction) throw { statusCode: 404, message: 'Correction request not found' };

    if (correction.status !== 'pending') {
      throw {
        statusCode: 400,
        message: `Cannot review a ${correction.status} request. Only pending requests can be reviewed.`,
      };
    }

    const updateData = {
      status,
      reviewed_by: reviewerId,
      rejection_reason: status === 'rejected' ? rejection_reason : null,
    };

    await correctionRepository.update(id, updateData);

    // If approved → update/create attendance record
    if (status === 'approved') {
      const rules = await rulesRepository.getRules();
      const clockIn = new Date(correction.requested_clock_in);
      const clockOut = new Date(correction.requested_clock_out);
      const workingHours = calculateWorkingHours(clockIn, clockOut);
      const attendanceStatus = calculateStatus(clockIn, clockOut, rules);

      await attendanceRepository.upsert(correction.user_id, correction.attendance_date, {
        clock_in: clockIn,
        clock_out: clockOut,
        working_hours: workingHours,
        status: attendanceStatus,
        is_manual: true,
      });
    }

    const action =
      status === 'approved' ? ACTIONS.CORRECTION_APPROVED : ACTIONS.CORRECTION_REJECTED;

    await createAuditLog({
      userId: reviewerId,
      action,
      entity: ENTITIES.CORRECTION,
      entityId: id,
      oldData: { status: 'pending' },
      newData: { status, rejection_reason },
      ipAddress,
    });

    return correctionRepository.findById(id);
  }
}

module.exports = new CorrectionService();
