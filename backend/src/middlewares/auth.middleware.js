const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response.util');
const { User } = require('../models');

/**
 * JWT Authentication Middleware
 * Verifies Bearer token, attaches req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data (ensures deactivated accounts are rejected)
    const user = await User.findOne({
      where: { id: decoded.userId, status: 'active' },
      include: [{ association: 'role', attributes: ['name'] }],
    });

    if (!user) {
      return sendError(res, 'User not found or inactive.', 401);
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name,
      employee_code: user.employee_code,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Token expired. Please login again.', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid token.', 401);
    }
    next(error);
  }
};

module.exports = { authenticate };
