import { Loader2, ShieldCheck } from 'lucide-react';

export const Spinner = ({ size = 'md', className = '' }) => {
  const sizeClass = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  }[size];

  return <Loader2 className={`animate-spin text-indigo-400 ${sizeClass} ${className}`} />;
};

export const FullScreenLoader = ({ label = 'Verifying session...' }) => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4">
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/70 px-8 py-7 shadow-2xl backdrop-blur-xl">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 ring-1 ring-indigo-500/30">
        <ShieldCheck className="h-6 w-6 text-indigo-400" />
      </div>
      <Spinner size="md" />
      <p className="text-sm font-medium text-slate-300">{label}</p>
    </div>
  </div>
);
