const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { createUserSchema, updateUserSchema, validate } = require('../validations/user.validation');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management endpoints
 */

// Admin + HR can view users
router.get('/', authenticate, authorize('admin', 'hr'), userController.getUsers);
router.get('/:id', authenticate, authorize('admin', 'hr'), userController.getUserById);

// Admin only for create/update/delete
router.post('/', authenticate, authorize('admin'), validate(createUserSchema), userController.createUser);
router.put('/:id', authenticate, authorize('admin'), validate(updateUserSchema), userController.updateUser);
router.delete('/:id', authenticate, authorize('admin'), userController.deleteUser);

module.exports = router;
