const express = require('express');
const router = express.Router();
const rulesController = require('../controllers/rules.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { rulesSchema, validate } = require('../validations/rules.validation');

/**
 * @swagger
 * tags:
 *   name: Attendance Rules
 *   description: Attendance rules configuration
 */

router.get('/', authenticate, rulesController.getRules);
router.put('/', authenticate, authorize('admin'), validate(rulesSchema), rulesController.updateRules);

module.exports = router;
