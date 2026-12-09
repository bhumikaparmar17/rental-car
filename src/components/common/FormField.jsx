export function FormField({ label, error, hint, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-charcoal tracking-wide">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-slate-muted">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export const inputClassName =
  'h-[42px] w-full rounded-lg border border-border-warm bg-surface px-3 text-sm text-charcoal placeholder:text-slate-muted/70 focus:outline-none focus:border-navy focus:ring-2 focus:ring-gold/25 transition-all duration-150';
