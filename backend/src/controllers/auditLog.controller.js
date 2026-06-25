const auditLogService = require('../services/auditLog.service');
const { sendPaginated } = require('../utils/response.util');

class AuditLogController {
  /**
   * @swagger
   * /api/audit-logs:
   *   get:
   *     tags: [Audit Logs]
   *     summary: Get audit logs (Admin only)
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer }
   *       - in: query
   *         name: limit
   *         schema: { type: integer }
   *       - in: query
   *         name: action
   *         schema: { type: string }
   *       - in: query
   *         name: entity
   *         schema: { type: string }
   *       - in: query
   *         name: startDate
   *         schema: { type: string, format: date }
   *       - in: query
   *         name: endDate
   *         schema: { type: string, format: date }
   */
  async getLogs(req, res, next) {
    try {
      const { page = 1, limit = 20, action, entity, startDate, endDate, userId } = req.query;
      const result = await auditLogService.getLogs({
        page: parseInt(page),
        limit: parseInt(limit),
        action,
        entity,
        startDate,
        endDate,
        userId,
      });
      return sendPaginated(res, result.logs, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuditLogController();
