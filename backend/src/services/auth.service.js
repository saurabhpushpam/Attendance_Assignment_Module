const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const { createAuditLog, ACTIONS, ENTITIES } = require('../middlewares/audit.middleware');

class AuthService {
  async login(email, password, ipAddress) {
    // Find user with password included
    const user = await userRepository.findByEmail(email, true);

    if (!user) {
      throw { statusCode: 401, message: 'Invalid email or password' };
    }

    if (user.status !== 'active') {
      throw { statusCode: 403, message: 'Account is deactivated. Please contact HR.' };
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw { statusCode: 401, message: 'Invalid email or password' };
    }

    // Get role name
    const fullUser = await userRepository.findById(user.id);

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: fullUser.role.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    // Audit log
    await createAuditLog({
      userId: user.id,
      action: ACTIONS.LOGIN,
      entity: ENTITIES.AUTH,
      entityId: user.id,
      newData: { email, role: fullUser.role.name },
      ipAddress,
    });

    return {
      token,
      user: {
        id: fullUser.id,
        employee_code: fullUser.employee_code,
        first_name: fullUser.first_name,
        last_name: fullUser.last_name,
        email: fullUser.email,
        role: fullUser.role.name,
        department: fullUser.department,
        designation: fullUser.designation,
      },
    };
  }

  async logout(userId, ipAddress) {
    await createAuditLog({
      userId,
      action: ACTIONS.LOGOUT,
      entity: ENTITIES.AUTH,
      entityId: userId,
      ipAddress,
    });
    return true;
  }

  async getMe(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw { statusCode: 404, message: 'User not found' };
    return user;
  }
}

module.exports = new AuthService();
