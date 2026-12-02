const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getPasswordChecks = (password = '') => [
  {
    id: 'length',
    label: 'At least 8 characters',
    passed: password.length >= 8,
  },
  {
    id: 'upper',
    label: 'One uppercase letter (A-Z)',
    passed: /[A-Z]/.test(password),
  },
  {
    id: 'lower',
    label: 'One lowercase letter (a-z)',
    passed: /[a-z]/.test(password),
  },
  {
    id: 'number',
    label: 'One number (0-9)',
    passed: /\d/.test(password),
  },
  {
    id: 'special',
    label: 'One special character (!@#$...)',
    passed: /[^A-Za-z0-9]/.test(password),
  },
];

export const validateName = (name) => {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
  if (trimmed.length > 80) return 'Full name cannot exceed 80 characters.';
  return '';
};

export const validateEmail = (email) => {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return '';
};

export const validateStrongPassword = (password) => {
  if (!password) return 'Password is required.';
  const checks = getPasswordChecks(password);
  const failed = checks.find((check) => !check.passed);
  if (failed) {
    return 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.';
  }
  return '';
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
};
