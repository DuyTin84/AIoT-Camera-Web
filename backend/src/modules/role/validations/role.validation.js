const Joi = require("joi");

const ROLE_CODE_PATTERN = /^[a-z0-9_-]+$/;
const objectIdSchema = Joi.string().hex().length(24);

const roleIdParamSchema = Joi.object({
  id: objectIdSchema.required(),
});

const createRoleSchema = Joi.object({
  code: Joi.string()
    .trim()
    .lowercase()
    .min(2)
    .max(50)
    .pattern(ROLE_CODE_PATTERN)
    .required(),
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().allow("").max(255).default(""),
  permissionIds: Joi.array().items(objectIdSchema).unique().default([]),
}).required();

const updateRoleSchema = Joi.object({
  code: Joi.string()
    .trim()
    .lowercase()
    .min(2)
    .max(50)
    .pattern(ROLE_CODE_PATTERN),
  name: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().allow("").max(255),
  permissionIds: Joi.array().items(objectIdSchema),
})
  .min(1)
  .required();

module.exports = {
  roleIdParamSchema,
  createRoleSchema,
  updateRoleSchema,
};
