const Joi = require('joi');

const correctionSchema = Joi.object({
  attendance_date: Joi.date().max('now').required().messages({
    'date.max': 'Cannot submit correction for a future date',
    'any.required': 'Attendance date is required',
  }),
  requested_clock_in: Joi.date().required().messages({
    'any.required': 'Requested clock in time is required',
  }),
  requested_clock_out: Joi.date().greater(Joi.ref('requested_clock_in')).required().messages({
    'date.greater': 'Clock out must be after clock in',
    'any.required': 'Requested clock out time is required',
  }),
  reason: Joi.string().min(10).max(500).required().messages({
    'string.min': 'Reason must be at least 10 characters',
    'any.required': 'Reason is required',
  }),
});

const reviewSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
  rejection_reason: Joi.when('status', {
    is: 'rejected',
    then: Joi.string().min(5).required().messages({
      'any.required': 'Rejection reason is required when rejecting',
    }),
    otherwise: Joi.string().optional().allow(''),
  }),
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

module.exports = { correctionSchema, reviewSchema, validate };
