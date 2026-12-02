export const InputField = ({
  id,
  label,
  type = 'text',
  icon: Icon,
  error,
  className = '',
  ...props
}) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-200">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-slate-950/70 py-2.5 pr-3.5 text-sm text-slate-100 placeholder-slate-500 transition focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
              : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs font-medium text-rose-400">{error}</p>}
    </div>
  );
};
