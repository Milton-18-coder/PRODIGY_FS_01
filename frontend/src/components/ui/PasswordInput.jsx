import { Check, Eye, EyeOff, Lock, X } from 'lucide-react';
import { useState } from 'react';
import { getPasswordChecks } from '../../utils/validation';

export const PasswordInput = ({
  id,
  label,
  value,
  error,
  showStrength = false,
  className = '',
  ...props
}) => {
  const [visible, setVisible] = useState(false);
  const checks = showStrength ? getPasswordChecks(value) : [];
  const passedCount = checks.filter((c) => c.passed).length;

  const strengthBarColor =
    passedCount <= 2
      ? 'bg-rose-500'
      : passedCount <= 4
      ? 'bg-amber-400'
      : 'bg-emerald-500';

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-200">
          {label}
        </label>
      )}
      <div className="relative">
        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-slate-950/70 py-2.5 pr-11 pl-10 text-sm text-slate-100 placeholder-slate-500 transition focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
              : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
          } ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

      {showStrength && value && (
        <div className="mt-2 space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  passedCount >= step ? strengthBarColor : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {checks.map((check) => (
              <li
                key={check.id}
                className={`flex items-center gap-1.5 text-xs ${
                  check.passed ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {check.passed ? (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <X className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span>{check.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
