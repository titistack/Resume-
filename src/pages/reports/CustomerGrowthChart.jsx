import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from '../../components/charts/ChartTooltip';
import { useLanguage } from '../../contexts/LanguageContext';

export default function CustomerGrowthChart({ data }) {
  const { t, formatDate, formatDateShort, formatCompact, formatNumber } = useLanguage();

  return (
    <div style={{ height: 280 }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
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
              <ChartTooltip labelFormatter={(value) => formatDate(value)} valueFormatter={(value) => formatNumber(value)} />
            }
            cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 4' }}
          />
          <Line
            type="monotone"
            dataKey="customers"
            name={t('reports.seriesTotal')}
            stroke="var(--blue)"
            strokeWidth={2.4}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
          />
          <Line
            type="monotone"
            dataKey="newCustomers"
            name={t('reports.seriesNew')}
            stroke="var(--purple)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
