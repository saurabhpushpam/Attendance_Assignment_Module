const Joi = require('joi');

const createUserSchema = Joi.object({
  employee_code: Joi.string().max(20).required(),
  first_name: Joi.string().max(100).required(),
  last_name: Joi.string().max(100).required(),
  email: Joi.string().email().required(),
  mobile: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .required()
    .messages({ 'string.pattern.base': 'Mobile must be 10-15 digits' }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain uppercase, number, and special character',
    }),
  department: Joi.string().max(100).optional().allow(''),
  designation: Joi.string().max(100).optional().allow(''),
  role_id: Joi.number().integer().valid(1, 2, 3).required(),
  status: Joi.string().valid('active', 'inactive').default('active'),
});

const updateUserSchema = Joi.object({
  first_name: Joi.string().max(100).optional(),
  last_name: Joi.string().max(100).optional(),
  email: Joi.string().email().optional(),
  mobile: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .optional(),
  department: Joi.string().max(100).optional().allow(''),
  designation: Joi.string().max(100).optional().allow(''),
  role_id: Joi.number().integer().valid(1, 2, 3).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const err = new Error('Validation failed');
    err.isJoi = true;
    err.details = error.details;
    return next(err);
  }
  next();
};

module.exports = { createUserSchema, updateUserSchema, validate };
