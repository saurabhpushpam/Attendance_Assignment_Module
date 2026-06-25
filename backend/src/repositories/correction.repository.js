const { AttendanceCorrection, User } = require('../models');
const { Op } = require('sequelize');

class CorrectionRepository {
  async create(data) {
    return AttendanceCorrection.create(data);
  }

  async findById(id) {
    return AttendanceCorrection.findOne({
      where: { id },
      include: [
        { model: User, as: 'user', attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'] },
        { model: User, as: 'reviewer', attributes: ['id', 'first_name', 'last_name'] },
      ],
    });
  }

  async findAll({ userId, page = 1, limit = 10, status = '', allUsers = false } = {}) {
    const where = {};
    if (!allUsers) where.user_id = userId;
    if (status) where.status = status;

    const offset = (page - 1) * limit;
    const { count, rows } = await AttendanceCorrection.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
        { model: User, as: 'reviewer', attributes: ['id', 'first_name', 'last_name'] },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return { corrections: rows, total: count, page, limit };
  }

  async findPendingByUserAndDate(userId, attendanceDate) {
    return AttendanceCorrection.findOne({
      where: {
        user_id: userId,
        attendance_date: attendanceDate,
        status: 'pending',
      },
    });
  }

  async update(id, data) {
    await AttendanceCorrection.update(data, { where: { id } });
    return this.findById(id);
  }
}

module.exports = new CorrectionRepository();
