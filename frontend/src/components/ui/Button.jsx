import { Spinner } from './Spinner';

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-400 hover:to-violet-500 focus-visible:ring-indigo-400',
  secondary:
    'border border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700/80 focus-visible:ring-slate-500',
  danger:
    'bg-rose-600 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-500 focus-visible:ring-rose-400',
  ghost:
    'text-slate-300 hover:bg-slate-800/70 hover:text-white focus-visible:ring-slate-500',
};

export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="sm" className="text-current" />}
      {children}
    </button>
  );
};
