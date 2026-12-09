import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-obsidian text-ivory hover:bg-graphite border border-obsidian',
    gold: 'btn-gold-metallic font-semibold',
    secondary:
      'bg-surface border border-border-warm text-charcoal hover:bg-surface-warm hover:border-gold/60',
    danger: 'bg-red-700 text-white hover:bg-red-800 border border-red-700',
    ghost: 'text-slate-muted hover:text-charcoal hover:bg-obsidian/5',
  };

  const sizes = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-[42px] px-4 text-sm',
    lg: 'h-[46px] px-5 text-sm',
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileHover={isDisabled ? undefined : { y: -1 }}
      whileTap={isDisabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.16, ease: LUXURY_EASE }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </motion.button>
  );
}
