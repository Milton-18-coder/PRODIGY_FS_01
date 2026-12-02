import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiClient, extractApiError } from '../api/axiosClient';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useToast } from '../context/ToastContext';
import { validateConfirmPassword, validateStrongPassword } from '../utils/validation';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = {};
    const passErr = validateStrongPassword(password);
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (passErr) errors.password = passErr;
    if (confirmErr) errors.confirmPassword = confirmErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await apiClient.post(`/auth/reset-password/${token}`, {
        password,
        confirmPassword,
      });
      showSuccess(data.message);
      navigate('/login', { replace: true });
    } catch (error) {
      const parsed = extractApiError(error);
      setFormError(parsed.message);
      showError(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your account"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert variant="error" message={formError} />

        <PasswordInput
          id="reset-password"
          label="New Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
          }}
          error={fieldErrors.password}
          showStrength
        />

        <PasswordInput
          id="reset-confirm-password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword)
              setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
          }}
          error={fieldErrors.confirmPassword}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {isSubmitting ? 'Updating password...' : 'Reset Password'}
        </Button>

        <p className="text-center text-sm text-slate-400">
          <Link to="/login" className="font-medium text-indigo-400 hover:text-indigo-300">
            Return to Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
