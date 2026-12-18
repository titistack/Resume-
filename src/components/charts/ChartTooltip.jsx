export default function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[150px] rounded-xl border border-line bg-elevated px-3 py-2.5 shadow-pop">
      <p className="mb-1.5 text-[11px] font-medium text-muted">{labelFormatter ? labelFormatter(label) : label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={`${entry.dataKey}-${entry.name}`} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: entry.color || entry.stroke || entry.fill }} />
            <span className="text-ink-2">{entry.name}</span>
            <span className="ms-auto font-semibold text-ink tnum">
              {valueFormatter ? valueFormatter(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
