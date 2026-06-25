const express = require('express');
const router = express.Router();
const correctionController = require('../controllers/correction.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { correctionSchema, reviewSchema, validate } = require('../validations/correction.validation');

/**
 * @swagger
 * tags:
 *   name: Corrections
 *   description: Attendance correction request endpoints
 */

// All users can submit and view their own
router.post('/', authenticate, validate(correctionSchema), correctionController.createCorrection);
router.get('/', authenticate, correctionController.getCorrections);
router.get('/:id', authenticate, correctionController.getCorrectionById);

// Admin/HR only - review
router.put('/:id/review', authenticate, authorize('admin', 'hr'), validate(reviewSchema), correctionController.reviewCorrection);

module.exports = router;
