import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, generateToken, setAuthCookie } from '../utils/token.js';

/**
 * POST /api/auth/register
 * Creates a new standard user account and issues an HTTP-only JWT cookie.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError('An account with this email address already exists.', 409);
  }

  // Explicitly assign 'user' role to prevent client-side privilege escalation
  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
  });

  const token = generateToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    user: user.toJSON(),
  });
});

/**
 * POST /api/auth/login
 * Authenticates a user by email & password and sets an HTTP-only JWT cookie.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    user: user.toJSON(),
  });
});

/**
 * POST /api/auth/logout
 * Clears the HTTP-only authentication cookie.
 */
export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
});

/**
 * PATCH /api/auth/me
 * Updates the authenticated user's editable profile fields (name only).
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;
  req.user.name = name;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: req.user.toJSON(),
  });
});

/**
 * POST /api/auth/forgot-password
 * Generates a short-lived password reset token without revealing account existence.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    if (env.nodeEnv === 'development') {
      const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
      console.info(`[DEV PASSWORD RESET] Reset link for ${user.email}: ${resetUrl}`);
    }
  }

  res.status(200).json({
    success: true,
    message:
      'If an account with that email exists, password reset instructions have been sent.',
  });
});

/**
 * POST /api/auth/reset-password/:token
 * Validates the reset token and updates the user's password.
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Password reset link is invalid or has expired.', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. Please log in with your new password.',
  });
});
