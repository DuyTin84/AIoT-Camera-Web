const Joi = require("joi");

const loginSchema = Joi.object({
  username: Joi.string().trim().min(1).max(50).required(),
  password: Joi.string().min(6).max(100).required(),
}).required();

module.exports = {
  loginSchema,
};
