const rulesService = require('../services/rules.service');
const { sendSuccess } = require('../utils/response.util');

class RulesController {
  /**
   * @swagger
   * /api/rules:
   *   get:
   *     tags: [Attendance Rules]
   *     summary: Get current attendance rules
   *     responses:
   *       200:
   *         description: Current attendance rules
   */
  async getRules(req, res, next) {
    try {
      const rules = await rulesService.getRules();
      return sendSuccess(res, rules, 'Attendance rules fetched');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/rules:
   *   put:
   *     tags: [Attendance Rules]
   *     summary: Update attendance rules (Admin only)
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               office_start_time:
   *                 type: string
   *                 example: "09:00"
   *               office_end_time:
   *                 type: string
   *                 example: "18:00"
   *               late_threshold_minutes:
   *                 type: integer
   *                 example: 15
   *               half_day_threshold_hours:
   *                 type: number
   *                 example: 4.0
   *               minimum_working_hours:
   *                 type: number
   *                 example: 8.0
   */
  async updateRules(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const rules = await rulesService.updateRules(req.body, req.user.id, ipAddress);
      return sendSuccess(res, rules, 'Attendance rules updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RulesController();
