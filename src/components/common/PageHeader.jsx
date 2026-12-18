import { cn } from '../../lib/cn';

export default function PageHeader({ title, description, actions, meta, className }) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between', className)}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[22px] font-bold leading-tight tracking-tight text-ink sm:text-2xl">{title}</h1>
          {meta}
        </div>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-[13px] font-normal leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
