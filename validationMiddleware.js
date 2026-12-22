const { validationResult } = require('express-validator');

/**
 * Format express-validator errors into a consistent 400 response.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return res.status(400).json({
      message: formatted[0].message,
      errors: formatted,
    });
  }
  next();
};

module.exports = { validateRequest };
