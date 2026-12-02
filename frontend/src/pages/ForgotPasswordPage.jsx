import { ArrowLeft, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient, extractApiError } from '../api/axiosClient';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { validateEmail } from '../utils/validation';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const err = validateEmail(email);
    if (err) {
      setFieldError(err);
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await apiClient.post('/auth/forgot-password', {
        email: email.trim(),
      });
      setStatusMessage(data.message);
      setEmail('');
    } catch (error) {
      const parsed = extractApiError(error);
      setErrorMessage(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we will issue a reset link"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Alert variant="success" message={statusMessage} />
        <Alert variant="error" message={errorMessage} />

        <InputField
          id="forgot-email"
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError('');
          }}
          error={fieldError}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          {isSubmitting ? 'Sending instructions...' : 'Send Reset Instructions'}
        </Button>

        <div className="flex justify-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
