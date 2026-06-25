const Joi = require('joi');

const rulesSchema = Joi.object({
  office_start_time: Joi.string()
    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .required()
    .messages({ 'string.pattern.base': 'Time format must be HH:MM (24h)' }),
  office_end_time: Joi.string()
    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .required()
    .messages({ 'string.pattern.base': 'Time format must be HH:MM (24h)' }),
  late_threshold_minutes: Joi.number().integer().min(0).max(120).required(),
  half_day_threshold_hours: Joi.number().min(1).max(12).required(),
  minimum_working_hours: Joi.number().min(1).max(12).required(),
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

module.exports = { rulesSchema, validate };
