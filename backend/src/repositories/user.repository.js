const { User, Role } = require('../models');
const { Op } = require('sequelize');

class UserRepository {
  async findAll({ page = 1, limit = 10, search = '', status = '' } = {}) {
    const where = {};
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { employee_code: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await User.findAndCountAll({
      where,
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return { users: rows, total: count, page, limit };
  }

  async findById(id) {
    return User.findOne({
      where: { id },
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
    });
  }

  async findByEmail(email, withPassword = false) {
    const query = { where: { email } };
    if (withPassword) {
      query.attributes = { include: ['password_hash'] };
    }
    return User.scope(withPassword ? 'withPassword' : 'defaultScope').findOne(query);
  }

  async findByEmployeeCode(employee_code) {
    return User.findOne({ where: { employee_code } });
  }

  async findByMobile(mobile) {
    return User.findOne({ where: { mobile } });
  }

  async create(data) {
    return User.create(data);
  }

  async update(id, data) {
    await User.update(data, { where: { id } });
    return this.findById(id);
  }

  async delete(id) {
    return User.update({ status: 'inactive' }, { where: { id } });
  }
}

module.exports = new UserRepository();
