const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const { createAuditLog, ACTIONS, ENTITIES } = require('../middlewares/audit.middleware');

class UserService {
  async getUsers(query) {
    return userRepository.findAll(query);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw { statusCode: 404, message: 'User not found' };
    return user;
  }

  async createUser(data, performedBy, ipAddress) {
    // Check unique constraints manually for better error messages
    const existingEmail = await userRepository.findByEmail(data.email);
    if (existingEmail) throw { statusCode: 409, message: 'Email already in use' };

    const existingCode = await userRepository.findByEmployeeCode(data.employee_code);
    if (existingCode) throw { statusCode: 409, message: 'Employee code already exists' };

    const existingMobile = await userRepository.findByMobile(data.mobile);
    if (existingMobile) throw { statusCode: 409, message: 'Mobile number already in use' };

    // Hash password
    const password_hash = await bcrypt.hash(data.password, 12);

    const user = await userRepository.create({
      ...data,
      password_hash,
    });

    await createAuditLog({
      userId: performedBy,
      action: ACTIONS.CREATE,
      entity: ENTITIES.USER,
      entityId: user.id,
      newData: { email: user.email, employee_code: user.employee_code, role_id: user.role_id },
      ipAddress,
    });

    return userRepository.findById(user.id);
  }

  async updateUser(id, data, performedBy, ipAddress) {
    const existing = await userRepository.findById(id);
    if (!existing) throw { statusCode: 404, message: 'User not found' };

    // Check unique email if changed
    if (data.email && data.email !== existing.email) {
      const emailUser = await userRepository.findByEmail(data.email);
      if (emailUser) throw { statusCode: 409, message: 'Email already in use' };
    }

    // Check unique mobile if changed
    if (data.mobile && data.mobile !== existing.mobile) {
      const mobileUser = await userRepository.findByMobile(data.mobile);
      if (mobileUser) throw { statusCode: 409, message: 'Mobile number already in use' };
    }

    const updated = await userRepository.update(id, data);

    await createAuditLog({
      userId: performedBy,
      action: ACTIONS.UPDATE,
      entity: ENTITIES.USER,
      entityId: id,
      oldData: { email: existing.email, status: existing.status },
      newData: data,
      ipAddress,
    });

    return updated;
  }

  async deleteUser(id, performedBy, ipAddress) {
    const existing = await userRepository.findById(id);
    if (!existing) throw { statusCode: 404, message: 'User not found' };

    if (existing.id === performedBy) {
      throw { statusCode: 400, message: 'Cannot deactivate your own account' };
    }

    await userRepository.delete(id);

    await createAuditLog({
      userId: performedBy,
      action: ACTIONS.DELETE,
      entity: ENTITIES.USER,
      entityId: id,
      oldData: { email: existing.email, status: existing.status },
      newData: { status: 'inactive' },
      ipAddress,
    });

    return true;
  }
}

module.exports = new UserService();
