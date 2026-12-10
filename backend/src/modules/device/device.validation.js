const Joi = require("joi");

const telemetryQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  telemetryQuerySchema,
};
