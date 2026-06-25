const userService = require('../services/user.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/response.util');

class UserController {
  /**
   * @swagger
   * /api/users:
   *   get:
   *     tags: [Users]
   *     summary: Get all users (Admin/HR)
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer, default: 1 }
   *       - in: query
   *         name: limit
   *         schema: { type: integer, default: 10 }
   *       - in: query
   *         name: search
   *         schema: { type: string }
   *       - in: query
   *         name: status
   *         schema: { type: string, enum: [active, inactive] }
   *     responses:
   *       200:
   *         description: Paginated user list
   */
  async getUsers(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '', status = '' } = req.query;
      const result = await userService.getUsers({
        page: parseInt(page),
        limit: parseInt(limit),
        search,
        status,
      });
      return sendPaginated(res, result.users, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   get:
   *     tags: [Users]
   *     summary: Get user by ID
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   */
  async getUserById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      return sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/users:
   *   post:
   *     tags: [Users]
   *     summary: Create new user (Admin only)
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/User'
   */
  async createUser(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const user = await userService.createUser(req.body, req.user.id, ipAddress);
      return sendCreated(res, user, 'User created successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   put:
   *     tags: [Users]
   *     summary: Update user (Admin only)
   */
  async updateUser(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const user = await userService.updateUser(req.params.id, req.body, req.user.id, ipAddress);
      return sendSuccess(res, user, 'User updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/users/{id}:
   *   delete:
   *     tags: [Users]
   *     summary: Deactivate user (Admin only)
   */
  async deleteUser(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      await userService.deleteUser(req.params.id, req.user.id, ipAddress);
      return sendSuccess(res, null, 'User deactivated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
