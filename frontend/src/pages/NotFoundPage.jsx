import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';

export const NotFoundPage = () => (
  <AuthLayout title="404 — Page Not Found" subtitle="The page you requested does not exist">
    <div className="text-center">
      <Link
        to="/dashboard"
        className="inline-flex rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-violet-500"
      >
        Go to Dashboard
      </Link>
    </div>
  </AuthLayout>
);
