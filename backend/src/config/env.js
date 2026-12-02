import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET && isProduction) {
  throw new Error('FATAL: JWT_SECRET environment variable must be defined in production.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: isTest
    ? process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/secure_auth_test'
    : process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_auth_db',
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev_only_fallback_secret_change_in_env_before_production_use_64chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieName: process.env.COOKIE_NAME || 'auth_token',
  cookieMaxAgeMs: Number(process.env.COOKIE_MAX_AGE_MS) || 24 * 60 * 60 * 1000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
};
