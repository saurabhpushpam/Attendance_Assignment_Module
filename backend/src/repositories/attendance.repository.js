const { Attendance, User } = require('../models');
const { Op } = require('sequelize');

class AttendanceRepository {
  async findByUserAndDate(userId, date) {
    return Attendance.findOne({ where: { user_id: userId, date } });
  }

  async findTodayByUser(userId) {
    const today = new Date().toISOString().split('T')[0];
    return Attendance.findOne({ where: { user_id: userId, date: today } });
  }

  async create(data) {
    return Attendance.create(data);
  }

  async update(id, data) {
    await Attendance.update(data, { where: { id } });
    return Attendance.findByPk(id);
  }

  async upsert(userId, date, data) {
    const [record, created] = await Attendance.findOrCreate({
      where: { user_id: userId, date },
      defaults: { user_id: userId, date, ...data },
    });
    if (!created) {
      await record.update(data);
    }
    return record.reload();
  }

  async findHistory({
    userId,
    page = 1,
    limit = 10,
    startDate,
    endDate,
    status,
    allUsers = false,
  } = {}) {
    const where = {};
    if (!allUsers) where.user_id = userId;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Attendance.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'employee_code', 'first_name', 'last_name'],
        },
      ],
      limit,
      offset,
      order: [['date', 'DESC']],
    });

    return { records: rows, total: count, page, limit };
  }

  async findAllForExport({ userId, startDate, endDate, status, allUsers = false } = {}) {
    const where = {};
    if (!allUsers) where.user_id = userId;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    return Attendance.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['employee_code', 'first_name', 'last_name'],
        },
      ],
      order: [['date', 'DESC']],
    });
  }

  async getDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const { sequelize } = require('../models');
    const { QueryTypes } = require('sequelize');

    const stats = await sequelize.query(
      `SELECT
        COUNT(CASE WHEN status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN status = 'late' THEN 1 END) as late_count,
        COUNT(CASE WHEN status = 'half_day' THEN 1 END) as half_day_count,
        COUNT(*) as total_count
       FROM attendance
       WHERE date = :today`,
      { replacements: { today }, type: QueryTypes.SELECT }
    );

    return stats[0];
  }

  async getWeeklyStats(userId) {
    const { sequelize } = require('../models');
    const { QueryTypes } = require('sequelize');

    return sequelize.query(
      `SELECT date, status, working_hours
       FROM attendance
       WHERE user_id = :userId
         AND date >= CURRENT_DATE - INTERVAL '7 days'
       ORDER BY date ASC`,
      { replacements: { userId }, type: QueryTypes.SELECT }
    );
  }
}

module.exports = new AttendanceRepository();
