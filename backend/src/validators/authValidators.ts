
import type { RequestHandler } from "express";
import {
  body,
  validationResult,
} from "express-validator";

const handleValidationErrors: RequestHandler = (
  req,
  res,
  next
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.type === "field" ? error.path : "unknown",
        message: error.msg,
      })),
    });
    return;
  }

  next();
};

export const validateRegister = [
  body("fullName")
    .isString()
    .withMessage("Full name must be text.")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must contain 2 to 100 characters."),

  body("email")
    .isString()
    .withMessage("Email must be text.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address."),

  body("phone")
    .isString()
    .withMessage("Phone number must be text.")
    .bail()
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit Indian mobile number."),

  body("password")
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must contain 8 to 72 characters."),

  handleValidationErrors,
];

export const validateLogin = [
  body("email")
    .isString()
    .withMessage("Email must be text.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address."),

  body("password")
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .notEmpty()
    .withMessage("Password is required."),

  handleValidationErrors,
];
