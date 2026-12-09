export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-xl border border-border-warm bg-surface p-8 text-center">
      {Icon && (
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-slate-muted">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-charcoal">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-slate-muted max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
