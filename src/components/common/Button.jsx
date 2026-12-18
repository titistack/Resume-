import { cn } from '../../lib/cn';

const VARIANTS = {
  primary:
    'brand-gradient text-[#07101f] shadow-[0_12px_26px_-16px_rgba(116,185,255,0.95)] hover:brightness-[1.06]',
  secondary: 'border border-line bg-elevated text-ink hover:border-line-strong hover:bg-card',
  ghost: 'text-ink-2 hover:bg-elevated hover:text-ink',
  outline: 'border border-line text-ink hover:bg-elevated',
  soft: 'tint-accent hover:brightness-110',
  danger: 'tint-danger hover:brightness-110',
};

const SIZES = {
  sm: 'h-9 gap-1.5 px-3 text-[13px]',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-sm',
  icon: 'h-9 w-9',
  'icon-sm': 'h-8 w-8',
};

export function buttonClass(variant = 'primary', size = 'md', className = '') {
  return cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap rounded-xl font-medium transition-all duration-200 active:scale-[.985] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className
  );
}

export default function Button({ variant = 'primary', size = 'md', className, icon: Icon, iconEnd: IconEnd, children, type = 'button', ...props }) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...props}>
      {Icon ? <Icon size={16} strokeWidth={2} className="shrink-0" /> : null}
      {children}
      {IconEnd ? <IconEnd size={16} strokeWidth={2} className="shrink-0" /> : null}
    </button>
  );
}
