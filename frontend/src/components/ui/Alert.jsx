import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const VARIANTS = {
  error: {
    box: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
    icon: AlertCircle,
  },
  success: {
    box: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    icon: CheckCircle2,
  },
  info: {
    box: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-200',
    icon: Info,
  },
};

export const Alert = ({ variant = 'error', message, className = '' }) => {
  if (!message) return null;
  const { box, icon: Icon } = VARIANTS[variant] || VARIANTS.error;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${box} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="leading-snug">{message}</span>
    </div>
  );
};
