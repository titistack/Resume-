import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';

const GAP = 8;

/**
 * Dropdown menu rendered in a portal so it is never clipped by a scrolling
 * table/card, and always stays inside the viewport (flipping above the
 * trigger when there is no room below).
 */
export default function Menu({ trigger, children, align = 'end', panelClassName = '', width = 'w-56' }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  useLayoutEffect(() => {
    if (!open) return;
    const anchor = triggerRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const rect = anchor.getBoundingClientRect();
    const size = panel.getBoundingClientRect();
    const rtl = document.documentElement.dir === 'rtl';
    const alignToEnd = (align === 'end' && !rtl) || (align === 'start' && rtl);

    const rawLeft = alignToEnd ? rect.right - size.width : rect.left;
    const left = Math.min(Math.max(GAP, rawLeft), window.innerWidth - size.width - GAP);

    const below = rect.bottom + GAP;
    const above = rect.top - GAP - size.height;
    const top = below + size.height > window.innerHeight - GAP && above > GAP ? above : below;

    setPos({ top, left });
  }, [open, align]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return;
      if (panelRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onReflow = () => setOpen(false);

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onReflow);
    window.addEventListener('scroll', onReflow, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onReflow);
      window.removeEventListener('scroll', onReflow, true);
    };
  }, [open]);

  return (
    <>
      <div className="relative" ref={triggerRef} onClick={() => setOpen((current) => !current)}>
        {trigger}
      </div>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden' }}
              className={cn(
                'fixed z-[100] animate-scale-in rounded-2xl border border-line bg-elevated p-1.5 shadow-pop',
                width,
                panelClassName
              )}
            >
              {typeof children === 'function'
                ? children(Object.assign(() => setOpen(false), { close: () => setOpen(false) }))
                : children}
            </div>,
            document.body
          )
        : null}
    </>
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
