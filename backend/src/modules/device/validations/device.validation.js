const Joi = require("joi");

//Kiem tra ObjectId cua camera
const deviceIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

//Kiem tra tham so phan trang
const telemetryQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(10000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
  deviceIdSchema,
  telemetryQuerySchema,
};
