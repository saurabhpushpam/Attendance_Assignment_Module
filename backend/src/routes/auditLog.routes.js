const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLog.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

/**
 * @swagger
 * tags:
 *   name: Audit Logs
 *   description: System audit log endpoints (Admin only)
 */

router.get('/', authenticate, authorize('admin'), auditLogController.getLogs);

module.exports = router;
