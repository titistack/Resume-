import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { useLanguage } from '../../contexts/LanguageContext';

export default function RevenueChart({ data, height = 288, showPrevious = true }) {
  const { t, formatCurrency, formatCompact, formatDateShort, formatDate } = useLanguage();

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--grid-line)" strokeDasharray="3 6" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value) => formatDateShort(value)}
            tickLine={false}
            axisLine={false}
            minTickGap={26}
            dy={8}
          />
          <YAxis tickFormatter={(value) => formatCompact(value)} tickLine={false} axisLine={false} width={46} />
          <Tooltip
            content={
              <ChartTooltip
                labelFormatter={(value) => formatDate(value)}
                valueFormatter={(value) => formatCurrency(value)}
              />
            }
            cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 4' }}
          />
          <Area
            type="monotone"
            dataKey="current"
            name={t('dashboard.currentPeriod')}
            stroke="var(--accent)"
            strokeWidth={2.4}
            fill="url(#revenueFill)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
          />
          {showPrevious ? (
            <Area
              type="monotone"
              dataKey="previous"
              name={t('dashboard.previousPeriod')}
              stroke="var(--muted)"
              strokeWidth={1.6}
              strokeDasharray="5 5"
              fill="transparent"
              dot={false}
              activeDot={false}
            />
          ) : null}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
