import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, verifyToken } from '../utils/token.js';

/**
 * Verifies the JWT stored in the HTTP-only cookie and loads the authenticated user.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.cookieName];

  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (error) {
    clearAuthCookie(res);
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Session expired. Please log in again.', 401);
    }
    throw new AppError('Invalid authentication token. Please log in again.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    clearAuthCookie(res);
    throw new AppError('User account no longer exists.', 401);
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to users whose role is included in allowedRoles.
 */
export const authorizeRoles = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((role) => role.toLowerCase());

  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const userRole = String(req.user.role || '').toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return next(
        new AppError('Access denied. You do not have permission to perform this action.', 403)
      );
    }

    return next();
  };
};
