const { AuditLog, User } = require('../models');
const { Op } = require('sequelize');

class AuditLogRepository {
  async findAll({ page = 1, limit = 20, userId, action, entity, startDate, endDate } = {}) {
    const where = {};
    if (userId) where.user_id = userId;
    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) where.created_at[Op.gte] = new Date(startDate);
      if (endDate) where.created_at[Op.lte] = new Date(endDate + 'T23:59:59');
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'],
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return { logs: rows, total: count, page, limit };
  }
}

module.exports = new AuditLogRepository();
