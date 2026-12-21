const Joi = require("joi");

const USER_PATTERN = /^[a-z0-9._-]+$/;
const objectIdSchema = Joi.string().hex().length(24);

const userIdParamSchema = Joi.object({
  id: objectIdSchema.required(),
});

const creteUserSchema = Joi.object({
  username: Joi.string()
    .trim()
    .lowercase()
    .min(3)
    .max(50)
    .pattern(USER_PATTERN)
    .required(),
  password: Joi.string().trim().min(6).max(128).required(),
  fullName: Joi.string().trim().allow("").max(100).default(""),
  isActive: Joi.boolean().default(true),
  roleIds: Joi.array().items(objectIdSchema).default([]),
  deviceIds: Joi.array().items(objectIdSchema).default([]),
}).required();

const updateUserSchema = Joi.object({
  username: Joi.string()
    .trim()
    .lowercase()
    .min(3)
    .max(50)
    .pattern(USER_PATTERN),
  password: Joi.string().trim().min(6).max(128),
  fullName: Joi.string().trim().allow("").max(100),
  isActive: Joi.boolean(),
  roleIds: Joi.array().items(objectIdSchema),
  deviceIds: Joi.array().items(objectIdSchema),
})
  .min(1)
  .required();

module.exports = {
  userIdParamSchema,
  creteUserSchema,
  updateUserSchema,
};
