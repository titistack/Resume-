import { b } from '../../lib/bilingual';

export default {
  title: b('تراکنش‌ها', 'Transactions'),
  description: b(
    'گردش مالی کسب‌وکار خود را ببینید؛ درآمد، هزینه‌ها و تراز خالص را در یک نگاه مرور کنید.',
    'Review your cash flow at a glance — income, expenses and the resulting net balance.'
  ),
  statIncome: b('کل درآمد', 'Total income'),
  statIncomeComparison: b('{count} تراکنش درآمدی', '{count} income transactions'),
  statExpenses: b('کل هزینه‌ها', 'Total expenses'),
  statExpensesComparison: b('{count} تراکنش هزینه‌ای', '{count} expense transactions'),
  statNet: b('تراز خالص', 'Net balance'),
  statNetComparison: b('درآمد منهای هزینه‌ها', 'Income minus expenses'),
  tableTitle: b('فهرست تراکنش‌ها', 'All transactions'),
  transactionId: b('شناسه تراکنش', 'Transaction ID'),
  tableDescription: b('گردش مالی با امکان جستجو، فیلتر نوع و بازه زمانی', 'Your cash flow with search, type and date filters'),
  filterType: b('نوع تراکنش', 'Transaction type'),
  filterRange: b('بازه زمانی', 'Date range'),
  income: b('درآمد', 'Income'),
  expense: b('هزینه', 'Expense'),
  columnMethod: b('روش پرداخت', 'Payment method'),
  columnReference: b('شماره ارجاع', 'Reference'),
  detailsTitle: b('جزئیات تراکنش', 'Transaction details'),
  detailsDescription: b('اطلاعات کامل تراکنش انتخاب‌شده', 'Full details of the selected transaction'),
  referenceLabel: b('شماره ارجاع', 'Reference'),
  exported: b('فهرست تراکنش‌های فیلترشده به‌صورت CSV دانلود شد', 'The filtered transaction list was downloaded as CSV'),
};
