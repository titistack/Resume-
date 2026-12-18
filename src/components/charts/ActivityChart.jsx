import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ActivityChart({ data, height = 288 }) {
  const { t, formatNumber, formatDateShort, formatDate } = useLanguage();

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }} barGap={3}>
          <CartesianGrid stroke="var(--grid-line)" strokeDasharray="3 6" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value) => formatDateShort(value)}
            tickLine={false}
            axisLine={false}
            minTickGap={18}
            dy={8}
          />
          <YAxis tickFormatter={(value) => formatNumber(value)} tickLine={false} axisLine={false} width={36} />
          <Tooltip
            content={
              <ChartTooltip labelFormatter={(value) => formatDate(value)} valueFormatter={(value) => formatNumber(value)} />
            }
            cursor={{ fill: 'var(--elevated)', opacity: 0.6, radius: 6 }}
          />
          <Bar dataKey="orders" name={t('dashboard.seriesOrders')} fill="var(--blue)" radius={[5, 5, 0, 0]} maxBarSize={9} />
          <Bar dataKey="customers" name={t('dashboard.seriesCustomers')} fill="var(--purple)" radius={[5, 5, 0, 0]} maxBarSize={9} />
          <Bar dataKey="projects" name={t('dashboard.seriesProjects')} fill="var(--pink)" radius={[5, 5, 0, 0]} maxBarSize={9} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
