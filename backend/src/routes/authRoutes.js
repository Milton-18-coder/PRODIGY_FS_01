import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import {
  forgotPasswordValidation,
  handleValidationErrors,
  loginValidation,
  registerValidation,
  resetPasswordValidation,
  updateProfileValidation,
} from '../middleware/validate.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

const router = Router();

router.post('/register', authLimiter, registerValidation, handleValidationErrors, register);
router.post('/login', authLimiter, loginValidation, handleValidationErrors, login);
router.post('/logout', logout);
router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidation,
  handleValidationErrors,
  forgotPassword
);
router.post(
  '/reset-password/:token',
  authLimiter,
  resetPasswordValidation,
  handleValidationErrors,
  resetPassword
);

router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfileValidation, handleValidationErrors, updateProfile);

export default router;
