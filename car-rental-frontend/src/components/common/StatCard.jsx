const CARD_VARIANTS = {
  white: {
    container:
      'bg-white border-[#E4E7EC] shadow-[0_1px_3px_rgba(16,38,58,0.04)] hover:shadow-[0_6px_18px_rgba(16,38,58,0.07)] hover:border-[#D5DCE4]',
    iconBox: 'bg-[#FAF6EC] border-[#E8DEC5] text-[#A8873E]',
    label: 'text-[#526273]',
    value: 'text-[#10263A]',
    hint: 'text-amber-800',
  },
  cream: {
    container:
      'bg-gradient-to-br from-[#FBF8F1] to-[#F5EFE0]/70 border-[#E6DAC0] shadow-[0_1px_3px_rgba(168,135,62,0.06)] hover:shadow-[0_6px_18px_rgba(168,135,62,0.12)] hover:border-[#D8C7A0]',
    iconBox: 'bg-white/90 border-[#E4D5B2] text-[#A8873E]',
    label: 'text-[#526273]',
    value: 'text-[#10263A]',
    hint: 'text-amber-800',
  },
  slate: {
    container:
      'bg-[#F7F9FB] border-[#DCE3EA] shadow-[0_1px_3px_rgba(16,38,58,0.04)] hover:shadow-[0_6px_18px_rgba(16,38,58,0.07)] hover:border-[#CAD4DF]',
    iconBox: 'bg-white border-[#DCE3EA] text-[#A8873E]',
    label: 'text-[#526273]',
    value: 'text-[#10263A]',
    hint: 'text-amber-800',
  },
  navy: {
    container:
      'bg-gradient-to-br from-[#10263A] to-[#17334D] border-[#1F405E] shadow-[0_4px_14px_rgba(16,38,58,0.14)] hover:shadow-[0_8px_22px_rgba(16,38,58,0.22)] hover:border-[#2A5378]',
    iconBox: 'bg-white/10 border-[#A8873E]/40 text-[#D4B46A]',
    label: 'text-slate-300',
    value: 'text-white',
    hint: 'text-amber-200',
  },
};

export function StatCard({
  label,
  value,
  title,
  hint,
  icon: Icon,
  badge,
  variant = 'white',
  className = '',
}) {
  const styles = CARD_VARIANTS[variant] || CARD_VARIANTS.white;

  return (
    <div
      className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-200 hover:-translate-y-0.5 ${styles.container} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span className={`block text-xs font-medium tracking-wide ${styles.label}`}>
            {label}
          </span>
          {title ? (
            <p className={`mt-1.5 text-base font-semibold leading-snug ${styles.value}`}>
              {title}
            </p>
          ) : (
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span
                className={`text-2xl sm:text-[28px] font-semibold tracking-tight tabular-nums leading-none ${styles.value}`}
              >
                {value}
              </span>
              {hint && (
                <span className={`text-xs font-normal leading-snug ${styles.hint}`}>
                  {hint}
                </span>
              )}
            </div>
          )}
        </div>

        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBox}`}
            aria-hidden="true"
          >
            <Icon className="w-4 h-4" strokeWidth={1.8} />
          </div>
        )}
      </div>

      {badge && <div className="mt-3 flex items-center">{badge}</div>}
    </div>
  );
}
