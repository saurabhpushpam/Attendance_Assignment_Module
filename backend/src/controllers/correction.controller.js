const correctionService = require('../services/correction.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/response.util');

class CorrectionController {
  /**
   * @swagger
   * /api/corrections:
   *   post:
   *     tags: [Corrections]
   *     summary: Submit a correction request
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [attendance_date, requested_clock_in, requested_clock_out, reason]
   *             properties:
   *               attendance_date:
   *                 type: string
   *                 format: date
   *               requested_clock_in:
   *                 type: string
   *                 format: date-time
   *               requested_clock_out:
   *                 type: string
   *                 format: date-time
   *               reason:
   *                 type: string
   */
  async createCorrection(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const correction = await correctionService.createCorrection(
        req.user.id,
        req.body,
        ipAddress
      );
      return sendCreated(res, correction, 'Correction request submitted successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/corrections:
   *   get:
   *     tags: [Corrections]
   *     summary: List correction requests
   */
  async getCorrections(req, res, next) {
    try {
      const { page = 1, limit = 10, status = '' } = req.query;
      const result = await correctionService.getCorrections(req.user.id, req.user.role, {
        page: parseInt(page),
        limit: parseInt(limit),
        status,
      });
      return sendPaginated(res, result.corrections, {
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
   * /api/corrections/{id}:
   *   get:
   *     tags: [Corrections]
   *     summary: Get a correction request by ID
   */
  async getCorrectionById(req, res, next) {
    try {
      const correction = await correctionService.getCorrectionById(
        req.params.id,
        req.user.id,
        req.user.role
      );
      return sendSuccess(res, correction);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/corrections/{id}/review:
   *   put:
   *     tags: [Corrections]
   *     summary: Approve or reject a correction request (Admin/HR)
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [status]
   *             properties:
   *               status:
   *                 type: string
   *                 enum: [approved, rejected]
   *               rejection_reason:
   *                 type: string
   */
  async reviewCorrection(req, res, next) {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress;
      const correction = await correctionService.reviewCorrection(
        req.params.id,
        req.user.id,
        req.body,
        ipAddress
      );
      return sendSuccess(
        res,
        correction,
        `Correction request ${req.body.status} successfully`
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CorrectionController();
