import {
  Armchair,
  Code2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Home,
  NotebookPen,
  Package,
  Sparkles,
} from 'lucide-react';

/* Category visual identity: icon + fixed palette pair for a subtle diagonal gradient. */
export const CATEGORY_META = {
  electronics: { icon: Cpu, from: '#74B9FF', to: '#A29BFE' },
  services: { icon: Sparkles, from: '#A29BFE', to: '#FD79A8' },
  health: { icon: HeartPulse, from: '#FD79A8', to: '#74B9FF' },
  education: { icon: GraduationCap, from: '#5FD3A6', to: '#74B9FF' },
  home: { icon: Home, from: '#F2C879', to: '#FD79A8' },
  furniture: { icon: Armchair, from: '#74B9FF', to: '#5FD3A6' },
  software: { icon: Code2, from: '#A29BFE', to: '#74B9FF' },
  stationery: { icon: NotebookPen, from: '#F2C879', to: '#74B9FF' },
};

export const CATEGORY_KEYS = Object.keys(CATEGORY_META);

export function categoryMeta(category) {
  return CATEGORY_META[category] || { icon: Package, from: '#74B9FF', to: '#A29BFE' };
}

/** Small gradient tile used in the table view (40px) and modals. */
export default function ProductThumbnail({ category, size = 40, iconSize = 18, className = '' }) {
  const meta = categoryMeta(category);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `linear-gradient(135deg, ${meta.from}, ${meta.to})`,
      }}
      aria-hidden="true"
    >
      <Icon size={iconSize} className="text-[#07101f]/45" strokeWidth={1.9} />
    </span>
  );
}
