import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ChartTooltip from '../../components/charts/ChartTooltip';
import { useLanguage } from '../../contexts/LanguageContext';

const PALETTE = ['var(--blue)', 'var(--purple)', 'var(--pink)', 'var(--success)', 'var(--warning)'];

export default function OrdersCategoryChart({ data }) {
  const { t, formatNumber, formatPercent } = useLanguage();

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const rows = data.map((item, index) => ({
    ...item,
    name: t('categories.' + item.key),
    color: PALETTE[index % PALETTE.length],
    share: total ? (item.value / total) * 100 : 0,
  }));

  return (
    <div className="flex flex-col items-center gap-6 p-5 lg:flex-row lg:items-center">
      <div className="h-[240px] w-full max-w-[300px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              outerRadius={85}
              paddingAngle={2}
              strokeWidth={0}
            >
              {rows.map((row) => (
                <Cell key={row.key} fill={row.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip valueFormatter={(value) => formatPercent(value)} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="w-full min-w-0 space-y-3 lg:max-w-[240px]">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: row.color }} />
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">{row.name}</span>
            <span className="whitespace-nowrap text-xs font-medium text-ink tnum">
              {formatNumber(row.value)} · {formatPercent(row.share)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
