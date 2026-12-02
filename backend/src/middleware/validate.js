import { body, param, validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

const STRONG_PASSWORD_RULES =
  'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.';

const passwordValidator = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/[a-z]/)
    .withMessage(STRONG_PASSWORD_RULES)
    .matches(/[A-Z]/)
    .withMessage(STRONG_PASSWORD_RULES)
    .matches(/\d/)
    .withMessage(STRONG_PASSWORD_RULES)
    .matches(/[^A-Za-z0-9]/)
    .withMessage(STRONG_PASSWORD_RULES);

export const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
  passwordValidator('password'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
];

export const resetPasswordValidation = [
  param('token').trim().notEmpty().withMessage('Reset token is required'),
  passwordValidator('password'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];

export const updateProfileValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
];

export const updateRoleValidation = [
  param('id').isMongoId().withMessage('Invalid user ID'),
  body('role')
    .trim()
    .toLowerCase()
    .isIn(['user', 'admin'])
    .withMessage('Role must be either user or admin'),
];

export const userIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid user ID'),
];

/**
 * Formats express-validator failures into a structured 400 AppError.
 */
export const handleValidationErrors = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = {};
  for (const err of result.array({ onlyFirstError: true })) {
    formattedErrors[err.path] = err.msg;
  }

  const firstMessage = Object.values(formattedErrors)[0] || 'Validation failed';
  return next(new AppError(firstMessage, 400, formattedErrors));
};
