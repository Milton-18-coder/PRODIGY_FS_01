import {
  Calendar,
  CheckCircle2,
  Edit3,
  KeyRound,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractApiError } from '../api/axiosClient';
import { Navbar } from '../components/layout/Navbar';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateName } from '../utils/validation';

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const DashboardPage = () => {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSaveName = async (e) => {
    e.preventDefault();
    const err = validateName(nameInput);
    if (err) {
      setNameError(err);
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ name: nameInput.trim() });
      showSuccess('Profile name updated successfully.');
      setEditingName(false);
    } catch (error) {
      const parsed = extractApiError(error);
      setNameError(parsed.message);
      showError(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showSuccess('Logged out successfully.');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-violet-950/70 p-6 shadow-xl sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Authenticated Session Active
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-sm text-slate-300">
                Manage your profile details, review account security, and monitor access permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/25"
                >
                  <Shield className="h-4 w-4" />
                  Open Admin Dashboard
                </Link>
              )}
              <Button variant="secondary" onClick={handleLogout} isLoading={loggingOut}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Information Card */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg backdrop-blur-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">User Profile Information</h2>
                  <p className="text-xs text-slate-400">Personal identity &amp; role assignment</p>
                </div>
              </div>

              {!editingName && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setNameInput(user?.name || '');
                    setNameError('');
                    setEditingName(true);
                  }}
                  className="px-2.5 py-1.5 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Name
                </Button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="space-y-4">
                <InputField
                  id="profile-name"
                  label="Full Name"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  error={nameError}
                  icon={UserIcon}
                />
                <div className="flex items-center gap-2">
                  <Button type="submit" isLoading={saving}>
                    Save Changes
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setEditingName(false)}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-800/80 text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-400">
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    Full Name
                  </dt>
                  <dd className="font-medium text-slate-100">{user?.name}</dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-400">
                    <Mail className="h-4 w-4 text-slate-500" />
                    Email Address
                  </dt>
                  <dd className="font-medium text-slate-100">{user?.email}</dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-400">
                    <Shield className="h-4 w-4 text-slate-500" />
                    Access Role
                  </dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        isAdmin
                          ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30'
                      }`}
                    >
                      {user?.role}
                    </span>
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Account Details Card */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg backdrop-blur-sm">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Account Details &amp; Security</h2>
                <p className="text-xs text-slate-400">Timestamps and authentication posture</p>
              </div>
            </div>

            <dl className="divide-y divide-slate-800/80 text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-slate-400">
                  <KeyRound className="h-4 w-4 text-slate-500" />
                  Account ID
                </dt>
                <dd className="truncate font-mono text-xs text-slate-300">{user?._id}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-slate-400">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  Member Since
                </dt>
                <dd className="font-medium text-slate-200">{formatDate(user?.createdAt)}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-slate-400">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  Last Updated
                </dt>
                <dd className="font-medium text-slate-200">{formatDate(user?.updatedAt)}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-400">Session Storage</dt>
                <dd className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                  HTTP-Only JWT Cookie
                </dd>
              </div>
            </dl>

            <Alert
              variant="info"
              className="mt-4"
              message="Your password is hashed with bcrypt and never exposed via API responses."
            />
          </section>
        </div>
      </main>
    </div>
  );
};
