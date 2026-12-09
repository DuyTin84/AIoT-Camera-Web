const { UnprocessableError } = require("../core/errors");

function validate(schema) {
  return function (req, res, next) {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: "Invalid value",
        rule: detail.type,
        params: {},
      }));

      return next(new UnprocessableError(errors));
    }

    req.validatedQuery = value;

    next();
  };
}

module.exports = validate;
