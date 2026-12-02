import { Mail, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractApiError } from '../api/axiosClient';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validateStrongPassword,
} from '../utils/validation';

export const RegisterPage = () => {
  const { register } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (formError) setFormError('');
  };

  const validate = () => {
    const errors = {};
    const nameErr = validateName(form.name);
    const emailErr = validateEmail(form.email);
    const passwordErr = validateStrongPassword(form.password);
    const confirmErr = validateConfirmPassword(form.password, form.confirmPassword);

    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (passwordErr) errors.password = passwordErr;
    if (confirmErr) errors.confirmPassword = confirmErr;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      showSuccess('Account created successfully! Welcome to AuthGuard.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const parsed = extractApiError(error, 'Registration failed. Please try again.');
      setFormError(parsed.message);
      if (Object.keys(parsed.errors).length > 0) {
        setFieldErrors(parsed.errors);
      }
      showError(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register with a strong password to get started"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert variant="error" message={formError} />

        <InputField
          id="register-name"
          label="Full Name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Jane Doe"
          icon={UserIcon}
          value={form.name}
          onChange={handleChange('name')}
          error={fieldErrors.name}
        />

        <InputField
          id="register-email"
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="jane@example.com"
          icon={Mail}
          value={form.email}
          onChange={handleChange('email')}
          error={fieldErrors.email}
        />

        <PasswordInput
          id="register-password"
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={form.password}
          onChange={handleChange('password')}
          error={fieldErrors.password}
          showStrength
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={fieldErrors.confirmPassword}
        />

        <div className="pt-1">
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Register'}
          </Button>
        </div>

        <p className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-400 transition hover:text-indigo-300"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
