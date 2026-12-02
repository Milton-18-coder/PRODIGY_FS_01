import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';

export const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60">
      <Navbar />
      <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 ring-1 ring-rose-500/30">
          <ShieldAlert className="h-8 w-8 text-rose-400" />
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">403 — Access Denied</h1>
        <p className="mt-2 text-sm text-slate-400">
          You do not have the required permissions to view this page. Administrator privileges are
          required.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-violet-500"
        >
          Return to Dashboard
        </Link>
      </main>
    </div>
  );
};
