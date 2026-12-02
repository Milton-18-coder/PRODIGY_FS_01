import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a short-lived JWT containing the user ID and role.
 */
export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
    }
  );

/**
 * Verifies a JWT signature and expiration.
 */
export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
});

/**
 * Attaches the JWT as an HTTP-only cookie on the response.
 */
export const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, {
    ...getCookieOptions(),
    maxAge: env.cookieMaxAgeMs,
  });
};

/**
 * Clears the authentication cookie using matching security attributes.
 */
export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, getCookieOptions());
};
