const Joi = require("joi");
const { CATEGORIES } = require("../config/constants");

const categoryIds = CATEGORIES.map((c) => c.id);

const createDeedSchema = Joi.object({
  receiver_user_id: Joi.string().trim().min(3).max(50).required().messages({
    "string.empty": "Receiver user ID is required",
    "string.min": "Receiver user ID must be at least 3 characters",
    "any.required": "Receiver user ID is required",
  }),
  category: Joi.string()
    .valid(...categoryIds)
    .required()
    .messages({
      "any.only": "Invalid category selected",
      "any.required": "Category is required",
    }),
  description: Joi.string().trim().min(5).max(500).required().messages({
    "string.empty": "Description is required",
    "string.min": "Description must be at least 5 characters",
    "string.max": "Description must not exceed 500 characters",
    "any.required": "Description is required",
  }),
});

const registerSchema = Joi.object({
  display_name: Joi.string().trim().min(2).max(50).optional().messages({
    "string.min": "Display name must be at least 2 characters",
    "string.max": "Display name must not exceed 50 characters",
  }),
});

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((detail) => ({
      field: detail.path.join("."),
      message: detail.message,
    }));
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }
  req.body = value;
  next();
};

module.exports = {
  validateCreateDeed: validate(createDeedSchema),
  validateRegister: validate(registerSchema),
};
