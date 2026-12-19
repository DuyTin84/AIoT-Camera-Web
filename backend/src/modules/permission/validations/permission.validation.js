const Joi = require("joi");

const PERMISSION_CODE_PATTERN = /^[a-z0-9:_-]+$/;

const permissionIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const createPermissionSchema = Joi.object({
  code: Joi.string()
    .trim()
    .lowercase()
    .min(2)
    .max(80)
    .pattern(PERMISSION_CODE_PATTERN)
    .required(),
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().allow("").max(255).default(""),
}).required();

const updatePermissionSchema = Joi.object({
  code: Joi.string()
    .trim()
    .lowercase()
    .min(2)
    .max(80)
    .pattern(PERMISSION_CODE_PATTERN),
  name: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().allow("").max(255),
})
  .min(1)
  .required();

module.exports = {
  permissionIdParamSchema,
  createPermissionSchema,
  updatePermissionSchema,
};
