import { b } from '../../lib/bilingual';

export default {
  title: b('گزارش‌ها', 'Reports'),
  description: b(
    'درآمد، رشد مشتریان و عملکرد تیم را در بازه‌های زمانی مختلف تحلیل کنید.',
    'Analyse revenue, customer growth and team performance across different time ranges.'
  ),
  rangeLabel: b('بازه زمانی', 'Date range'),
  exportReport: b('خروجی گزارش', 'Export report'),
  exportDone: b('گزارش بازه انتخابی با فرمت CSV ذخیره شد', 'The selected report was saved as a CSV file'),
  kpiRevenue: b('درآمد بازه', 'Revenue for period'),
  kpiOrders: b('سفارش‌های بازه', 'Orders for period'),
  kpiNewCustomers: b('مشتریان جدید', 'New customers'),
  kpiCompletion: b('نرخ تکمیل پروژه‌ها', 'Project completion rate'),
  completedCount: b('{done} از {total} پروژه تکمیل شده', '{done} of {total} projects completed'),
  revenueTitle: b('گزارش درآمد', 'Revenue report'),
  revenueDesc: b('روند درآمد بازه انتخابی در مقایسه با دوره مشابه قبل', 'Revenue trend for the selected range compared with the previous equivalent period'),
  totalRevenue: b('مجموع درآمد بازه', 'Total revenue for the period'),
  currentPeriod: b('دوره جاری', 'Current period'),
  previousPeriod: b('دوره قبل', 'Previous period'),
  comparisonNote: b(
    'درآمد این بازه نسبت به دوره مشابه قبل {delta} تغییر داشته است.',
    'Revenue for this period changed {delta} compared with the previous equivalent period.'
  ),
  customerTitle: b('رشد مشتریان', 'Customer growth'),
  customerDesc: b('مجموع مشتریان و مشتریان جدید در ۱۲ ماه اخیر', 'Total customers and new customers over the last 12 months'),
  seriesTotal: b('کل مشتریان', 'Total customers'),
  seriesNew: b('مشتریان جدید', 'New customers'),
  categoryTitle: b('سفارش‌ها بر اساس دسته‌بندی', 'Orders by category'),
  categoryDesc: b('سهم هر دسته‌بندی از کل سفارش‌ها', 'Share of each category in total orders'),
  ordersShare: b('سهم از کل سفارش‌ها', 'Share of total orders'),
  projectsTitle: b('عملکرد پروژه‌ها', 'Project performance'),
  projectsDesc: b('پیشرفت همه پروژه‌ها به‌ترتیب میزان انجام‌شده', 'Progress of every project, sorted by completion'),
  teamTitle: b('عملکرد تیم', 'Team performance'),
  teamDesc: b('وظایف انجام‌شده، تحویل به‌موقع و امتیاز هر عضو', 'Completed tasks, on-time delivery and rating per member'),
  completedTasks: b('وظایف انجام‌شده', 'Completed tasks'),
  onTime: b('تحویل به‌موقع', 'On-time delivery'),
  rating: b('امتیاز', 'Rating'),
  progress: b('پیشرفت', 'Progress'),
};
