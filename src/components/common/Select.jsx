import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export default function Select({ options = [], className, value, onChange, ...props }) {
  return (
    <div className={cn('relative', className)}>
      <select value={value} onChange={onChange} className="field appearance-none pe-9" {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  );
}
