import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { downloadCSV } from '../lib/table';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import {
  customerGrowth,
  ordersByCategory,
  revenueDaily,
  revenueMonthly,
  revenueWeekly,
} from '../data/mockData';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import StatCard from '../components/common/StatCard';
import RevenueChart from '../components/charts/RevenueChart';
import CustomerGrowthChart from './reports/CustomerGrowthChart';
import OrdersCategoryChart from './reports/OrdersCategoryChart';
import ProjectPerformanceList from './reports/ProjectPerformanceList';
import TeamPerformanceList from './reports/TeamPerformanceList';

const bucket = (data) => {
  if (data.length <= 12) return data;
  const size = Math.ceil(data.length / 12);
  return Array.from({ length: 12 }, (_, index) =>
    data.slice(index * size, (index + 1) * size).reduce((sum, value) => sum + value, 0)
  );
};

const deltaOf = (current, previous) => ((current - previous) / Math.max(1, previous)) * 100;

export default function Reports() {
  const { t, formatCurrency, formatNumber, formatPercent, formatDate } = useLanguage();
  const { projects, isLoading } = useData();
  const { toast } = useToast();

  const [range, setRange] = useState('30');

  const rangeOptions = useMemo(
    () => [
      { value: '7', label: t('common.range7') },
      { value: '30', label: t('common.range30') },
      { value: '90', label: t('common.range90') },
      { value: '365', label: t('common.range365') },
    ],
    [t]
  );

  const days = Number(range);
  const series = useMemo(() => {
    if (days <= 30) return revenueDaily.slice(-days);
    if (days <= 90) return revenueWeekly;
    return revenueMonthly;
  }, [days]);

  const totals = useMemo(
    () =>
      series.reduce((acc, point) => ({ current: acc.current + point.current, previous: acc.previous + point.previous }), {
        current: 0,
        previous: 0,
      }),
    [series]
  );

  const revenueDelta = deltaOf(totals.current, totals.previous);
  const ordersValue = Math.round(totals.current / 138);
  const ordersPrevious = Math.round(totals.previous / 138);
  const ordersDelta = deltaOf(ordersValue, ordersPrevious);

  const growthMonths = days >= 365 ? 12 : days >= 90 ? 3 : 1;
  const growthCurrent = customerGrowth.slice(-growthMonths);
  const growthPrevious = customerGrowth.slice(-2 * growthMonths, -growthMonths);
  const newCustomers = growthCurrent.reduce((sum, point) => sum + point.newCustomers, 0);
  const newCustomersPrevious = growthPrevious.reduce((sum, point) => sum + point.newCustomers, 0);
  const newCustomersDelta = growthPrevious.length ? deltaOf(newCustomers, newCustomersPrevious) : undefined;

  const completedProjects = projects.filter((project) => project.status === 'completed').length;
  const completionRate = projects.length ? (completedProjects / projects.length) * 100 : 0;

  const rangeLabel = t('common.range' + range);

  const exportReport = () => {
    downloadCSV(
      `orbit-report-${range}d.csv`,
      [
        { header: t('common.date'), value: (row) => (typeof row.date === 'string' ? row.date : formatDate(row.date)) },
        { header: t('reports.currentPeriod'), value: (row) => row.current },
        { header: t('reports.previousPeriod'), value: (row) => row.previous },
      ],
      [{ date: t('common.total'), current: totals.current, previous: totals.previous }, ...series]
    );
    toast({ title: t('common.exported'), description: t('reports.exportDone') });
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title={t('reports.title')}
        description={t('reports.description')}
        actions={
          <>
            <Select
              value={range}
              onChange={(event) => setRange(event.target.value)}
              options={rangeOptions}
              className="w-40"
              aria-label={t('reports.rangeLabel')}
            />
            <Button variant="secondary" icon={Download} onClick={exportReport}>
              {t('reports.exportReport')}
            </Button>
          </>
        }
      />

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('reports.kpiRevenue')}
          value={formatCurrency(totals.current)}
          delta={revenueDelta}
          icon={Wallet}
          accent="blue"
          spark={bucket(series.map((point) => point.current))}
          loading={isLoading}
        />
        <StatCard
          title={t('reports.kpiOrders')}
          value={formatNumber(ordersValue)}
          delta={ordersDelta}
          icon={ShoppingBag}
          accent="purple"
          spark={bucket(series.map((point) => point.current / 138))}
          loading={isLoading}
        />
        <StatCard
          title={t('reports.kpiNewCustomers')}
          value={formatNumber(newCustomers)}
          delta={newCustomersDelta}
          icon={Users}
          accent="pink"
          spark={growthCurrent.map((point) => point.newCustomers)}
          loading={isLoading}
        />
        <StatCard
          title={t('reports.kpiCompletion')}
          value={formatPercent(completionRate)}
          icon={CheckCircle2}
          accent="success"
          comparison={t('reports.completedCount', {
            done: formatNumber(completedProjects),
            total: formatNumber(projects.length),
          })}
          loading={isLoading}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader title={t('reports.revenueTitle')} subtitle={rangeLabel} />
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-5">
          <div>
            <p className="text-[11px] text-muted">{t('reports.totalRevenue')}</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-2xl font-semibold tracking-tight text-ink tnum">{formatCurrency(totals.current)}</p>
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tnum',
                  revenueDelta >= 0 ? 'tint-success' : 'tint-danger'
                )}
              >
                {revenueDelta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {formatPercent(Math.abs(revenueDelta))}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" />
              {t('reports.currentPeriod')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-muted" />
              {t('reports.previousPeriod')}
            </span>
          </div>
        </div>
        <div className="px-2 pt-2 sm:px-4">
          <RevenueChart data={series} />
        </div>
        <p className="border-t border-line px-5 py-3 text-[11px] leading-relaxed text-muted">
          {t('reports.comparisonNote', { delta: formatPercent(revenueDelta) })}
        </p>
      </Card>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('reports.customerTitle')} subtitle={t('reports.customerDesc')} />
          <div className="flex flex-wrap items-center gap-3 px-5 pt-4 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue" />
              {t('reports.seriesTotal')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple" />
              {t('reports.seriesNew')}
            </span>
          </div>
          <div className="px-2 pb-4 pt-3 sm:px-3">
            <CustomerGrowthChart data={customerGrowth} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t('reports.categoryTitle')} subtitle={t('reports.categoryDesc')} />
          <OrdersCategoryChart data={ordersByCategory} />
        </Card>
      </section>

      <Card className="overflow-hidden">
        <CardHeader title={t('reports.projectsTitle')} subtitle={t('reports.projectsDesc')} />
        <ProjectPerformanceList projects={projects} />
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title={t('reports.teamTitle')} subtitle={t('reports.teamDesc')} />
        <TeamPerformanceList />
      </Card>
    </div>
  );
}
