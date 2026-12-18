import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export default function Menu({ trigger, children, align = 'end', panelClassName = '', width = 'w-56' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((current) => !current)}>{trigger}</div>
      {open ? (
        <div
          className={cn(
            'absolute z-50 mt-2 origin-top animate-scale-in rounded-2xl border border-line bg-elevated p-1.5 shadow-pop',
            align === 'end' ? 'end-0' : 'start-0',
            width,
            panelClassName
          )}
        >
          {typeof children === 'function' ? children(Object.assign(() => setOpen(false), { close: () => setOpen(false) })) : children}
        </div>
      ) : null}
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, danger = false, className, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-start text-[13px] transition-colors',
        danger ? 'text-danger hover-danger' : 'text-ink-2 hover:bg-card hover:text-ink',
        className
      )}
      {...props}
    >
      {Icon ? <Icon size={16} className="shrink-0" /> : null}
      <span className="truncate">{children}</span>
    </button>
  );
}

export function MenuSeparator() {
  return <div className="my-1.5 h-px bg-line" />;
}
