import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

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

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
});

export const setAuthCookie = (res, token) => {
  res.cookie(env.cookieName, token, {
    ...getCookieOptions(),
    maxAge: env.cookieMaxAgeMs,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, getCookieOptions());
};
