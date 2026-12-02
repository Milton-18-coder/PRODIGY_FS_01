import { LayoutDashboard, LogOut, Shield, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

export const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showSuccess('You have been logged out securely.');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass = (path) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/25">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight">AuthGuard</span>
          </Link>

          <nav className="hidden items-center gap-2 sm:flex">
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            {isAdmin && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                <Shield className="h-4 w-4" />
                Admin Panel
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 py-1 pr-3 pl-1.5 md:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
                {user.name?.charAt(0).toUpperCase()}
              </span>
              <span className="text-xs font-medium text-slate-200">{user.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                  isAdmin
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {user.role}
              </span>
            </div>
          )}

          <Button
            variant="secondary"
            onClick={handleLogout}
            isLoading={loggingOut}
            className="px-3 py-1.5 text-xs sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <div className="flex items-center gap-2 border-t border-slate-800/70 px-4 py-2 sm:hidden">
        <Link to="/dashboard" className={navLinkClass('/dashboard')}>
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>
        {isAdmin && (
          <Link to="/admin" className={navLinkClass('/admin')}>
            <Shield className="h-4 w-4" />
            Admin Panel
          </Link>
        )}
      </div>
    </header>
  );
};
