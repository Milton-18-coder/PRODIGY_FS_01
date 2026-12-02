import { RefreshCw, Shield, Trash2, UserCheck, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiClient, extractApiError } from '../api/axiosClient';
import { Navbar } from '../components/layout/Navbar';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AdminDashboardPage = () => {
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [stats, setStats] = useState({
    totalUsers: 0,
    adminCount: 0,
    standardUserCount: 0,
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get('/admin/dashboard');
      setStats(data.stats);
      setUsers(data.users || []);
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to load admin dashboard.');
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleToggleRole = async (target) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    setBusyUserId(target._id);
    try {
      const { data } = await apiClient.patch(`/admin/users/${target._id}/role`, {
        role: nextRole,
      });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? data.user : u)));
      setStats((prev) => ({
        ...prev,
        adminCount: nextRole === 'admin' ? prev.adminCount + 1 : prev.adminCount - 1,
        standardUserCount:
          nextRole === 'user' ? prev.standardUserCount + 1 : prev.standardUserCount - 1,
      }));
      showSuccess(`${target.name}'s role updated to ${nextRole}.`);
    } catch (err) {
      showError(extractApiError(err).message);
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (target) => {
    if (!window.confirm(`Delete account for ${target.email}? This action cannot be undone.`)) {
      return;
    }

    setBusyUserId(target._id);
    try {
      await apiClient.delete(`/admin/users/${target._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== target._id));
      setStats((prev) => ({
        totalUsers: Math.max(0, prev.totalUsers - 1),
        adminCount:
          target.role === 'admin' ? Math.max(0, prev.adminCount - 1) : prev.adminCount,
        standardUserCount:
          target.role === 'user'
            ? Math.max(0, prev.standardUserCount - 1)
            : prev.standardUserCount,
      }));
      showSuccess(`Deleted user ${target.email}.`);
    } catch (err) {
      showError(extractApiError(err).message);
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              <Shield className="h-3.5 w-3.5" />
              Role-Based Admin Access
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Admin Dashboard</h1>
            <p className="text-sm text-slate-400">
              Monitor registered users and manage role-based permissions.
            </p>
          </div>

          <Button variant="secondary" onClick={fetchAdminData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Alert variant="error" message={error} />

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-sm font-medium">Total Accounts</span>
              <Users className="h-5 w-5 text-indigo-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{stats.totalUsers}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-sm font-medium">Administrators</span>
              <Shield className="h-5 w-5 text-amber-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{stats.adminCount}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-sm font-medium">Standard Users</span>
              <UserCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{stats.standardUserCount}</p>
          </div>
        </div>

        {/* User Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl">
          <div className="border-b border-slate-800 px-6 py-4">
            <h2 className="text-base font-semibold text-white">Registered Users</h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-14">
              <Spinner size="lg" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/60 text-xs tracking-wider text-slate-400 uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Created</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {users.map((entry) => {
                    const isSelf = entry._id === currentUser?._id;
                    const isBusy = busyUserId === entry._id;
                    return (
                      <tr key={entry._id} className="transition hover:bg-slate-800/35">
                        <td className="px-6 py-4 font-medium text-slate-100">
                          {entry.name}
                          {isSelf && (
                            <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-400">
                              You
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-300">{entry.email}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              entry.role === 'admin'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-indigo-500/20 text-indigo-300'
                            }`}
                          >
                            {entry.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="secondary"
                              disabled={isSelf || isBusy}
                              onClick={() => handleToggleRole(entry)}
                              className="px-2.5 py-1 text-xs"
                            >
                              {entry.role === 'admin' ? 'Make User' : 'Make Admin'}
                            </Button>
                            <Button
                              variant="danger"
                              disabled={isSelf || isBusy}
                              onClick={() => handleDeleteUser(entry)}
                              aria-label={`Delete ${entry.email}`}
                              className="px-2.5 py-1 text-xs"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
