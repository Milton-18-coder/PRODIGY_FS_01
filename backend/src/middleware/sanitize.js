const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB operator keys ($ / .) and prototype-pollution keys.
 */
const sanitizeValue = (value, keyName = '') => {
  if (typeof value === 'string') {
    const isPasswordField = keyName.toLowerCase().includes('password');
    return isPasswordField ? value : value.trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (value !== null && typeof value === 'object') {
    const sanitized = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      if (BLOCKED_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue;
      }
      sanitized[key] = sanitizeValue(nestedValue, key);
    }
    return sanitized;
  }

  return value;
};

/**
 * Express middleware that sanitizes req.body and req.params in-place.
 */
export const sanitizeInputs = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (BLOCKED_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        delete req.query[key];
      }
    }
  }
  next();
};
