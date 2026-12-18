import { cn } from '../../lib/cn';

export default function Segmented({ options = [], value, onChange, size = 'sm', className }) {
  return (
    <div className={cn('inline-flex rounded-xl border border-line bg-bg p-1', className)} role="tablist">
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors duration-200',
              size === 'sm' ? 'h-7 px-2.5 text-[12px]' : 'h-8 px-3 text-[13px]',
              active ? 'bg-elevated text-ink shadow-sm' : 'text-muted hover:text-ink-2'
            )}
          >
            {Icon ? <Icon size={14} /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
