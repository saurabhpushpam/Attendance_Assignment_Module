const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class AuthController {
  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     tags: [Authentication]
   *     summary: Login with email and password
   *     security: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email:
   *                 type: string
   *                 example: admin@test.com
   *               password:
   *                 type: string
   *                 example: Admin@123
   *     responses:
   *       200:
   *         description: Login successful
   *       401:
   *         description: Invalid credentials
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const result = await authService.login(email, password, ipAddress);
      return sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     tags: [Authentication]
   *     summary: Logout current user
   *     responses:
   *       200:
   *         description: Logged out successfully
   */
  async logout(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      await authService.logout(req.user.id, ipAddress);
      return sendSuccess(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/me:
   *   get:
   *     tags: [Authentication]
   *     summary: Get current user profile
   *     responses:
   *       200:
   *         description: Current user data
   */
  async getMe(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id);
      return sendSuccess(res, user, 'User profile fetched');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
