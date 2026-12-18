import { cn } from '../../lib/cn';

const PAIRS = [
  ['#74B9FF', '#A29BFE'],
  ['#A29BFE', '#FD79A8'],
  ['#FD79A8', '#74B9FF'],
  ['#5FD3A6', '#74B9FF'],
  ['#F2C879', '#FD79A8'],
  ['#74B9FF', '#5FD3A6'],
];

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-16 w-16 text-lg',
};

function initials(name) {
  const text = String(name ?? '').trim();
  if (!text) return '?';
  const parts = text.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[1][0]}`;
}

export default function Avatar({ name, size = 'md', tone = 0, ring = false, className }) {
  const pair = PAIRS[Math.abs(Number(tone) || 0) % PAIRS.length];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-[#07101f]',
        SIZES[size] || SIZES.md,
        ring && 'ring-2 ring-card',
        className
      )}
      style={{ backgroundImage: `linear-gradient(135deg, ${pair[0]}, ${pair[1]})` }}
      title={name}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ people = [], max = 3, size = 'sm' }) {
  const visible = people.slice(0, max);
  const rest = people.length - visible.length;
  return (
    <div className="flex items-center">
      {visible.map((person, index) => (
        <span key={person?.id ?? index} className={index > 0 ? '-ms-2' : ''}>
          <Avatar name={person?.name} tone={person?.tone ?? index} size={size} ring />
        </span>
      ))}
      {rest > 0 ? (
        <span className="-ms-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-elevated text-[11px] font-semibold text-ink-2 ring-2 ring-card">
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
