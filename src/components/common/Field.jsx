import { cn } from '../../lib/cn';

export function Field({ label, error, hint, required, htmlFor, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="block text-xs font-medium text-ink-2">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, invalid, ...props }) {
  return <input className={cn('field', invalid && 'border-danger', className)} {...props} />;
}

export function Textarea({ className, invalid, ...props }) {
  return <textarea className={cn('field field-area', invalid && 'border-danger', className)} {...props} />;
}
