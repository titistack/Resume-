import { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  LifeBuoy,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { b } from '../lib/bilingual';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import Select from '../components/common/Select';
import { Field, Input, Textarea } from '../components/common/Field';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';

const FAQS = [
  {
    id: 'faq1',
    q: b('چگونه مشتری جدید اضافه کنم؟', 'How do I add a new customer?'),
    a: b(
      'از منوی «مشتریان» دکمه «افزودن مشتری» را انتخاب کنید، فرم را تکمیل کنید و ذخیره کنید. مشتری بلافاصله در جدول و شمارنده‌های بالای صفحه نمایش داده می‌شود.',
      'Open Customers from the sidebar, choose Add customer, complete the form and save. The customer appears in the table and summary counters immediately.'
    ),
  },
  {
    id: 'faq2',
    q: b('چطور داده‌ها را به CSV خروجی بگیرم؟', 'How do I export data to CSV?'),
    a: b(
      'در صفحه گزارش‌ها، تراکنش‌ها یا سفارش‌ها دکمه «خروجی CSV» را بزنید. فایل با تنظیمات جستجو و فیلتر فعلی شما ساخته می‌شود و متن فارسی به‌درستی در Excel نمایش داده می‌شود.',
      'Use the Export CSV button on Reports, Transactions or Orders. The file follows your current search and filters, and Persian text opens correctly in Excel.'
    ),
  },
  {
    id: 'faq3',
    q: b('چگونه زبان را تغییر دهم؟', 'How do I change the language?'),
    a: b(
      'از دکمه زبان در سربرگ (آیکون کره) فارسی یا انگلیسی را انتخاب کنید. کل چیدمان، جهت صفحه و اعداد به‌صورت خودکار تغییر می‌کنند و انتخاب شما ذخیره می‌شود.',
      'Use the globe button in the header to switch between Persian and English. Layout direction, copy and numbers adapt automatically, and your choice is remembered.'
    ),
  },
  {
    id: 'faq4',
    q: b('چگونه پوسته تیره یا روشن را فعال کنم؟', 'How do I switch between dark and light mode?'),
    a: b(
      'آیکون خورشید یا ماه در سربرگ پوسته را عوض می‌کند. برای انتخاب رنگ تأکیدی به «تنظیمات ← ظاهر» بروید؛ همه تغییرات در مرورگر ذخیره می‌شوند.',
      'The sun or moon icon in the header switches themes. To pick an accent colour, open Settings → Appearance. Every choice is saved in your browser.'
    ),
  },
  {
    id: 'faq5',
    q: b('چگونه وضعیت یک وظیفه را تغییر دهم؟', 'How do I change a task status?'),
    a: b(
      'در نمای کانبان کارت را بکشید و در ستون مقصد رها کنید، یا از منوی سه‌نقطه کارت گزینه «انتقال به» را انتخاب کنید. هر دو روش وضعیت را ذخیره می‌کنند.',
      'In the kanban view, drag a card into another column, or use the card menu and choose Move to. Both methods update the task status.'
    ),
  },
  {
    id: 'faq6',
    q: b('چگونه عضو جدید به تیم اضافه کنم؟', 'How do I invite a team member?'),
    a: b(
      'به صفحه «اعضای تیم» بروید و «افزودن عضو» را بزنید. نام، ایمیل، نقش و دپارتمان را وارد کنید. عضو جدید در پروژه‌ها و وظایف قابل انتخاب است.',
      'Open Team Members and choose Add member. Enter their name, email, role and department. The new member becomes available in projects and tasks.'
    ),
  },
  {
    id: 'faq7',
    q: b('گزارش درآمد را از کجا ببینم؟', 'Where can I see revenue reports?'),
    a: b(
      'در «نمای کلی» نمودار تحلیل درآمد را با فیلتر روزانه، هفتگی و ماهانه ببینید. صفحه «گزارش‌ها» مقایسه دوره‌ها، رشد مشتریان و عملکرد تیم را نیز نمایش می‌دهد.',
      'The Overview page shows revenue analytics with daily, weekly and monthly filters. Reports adds period comparisons, customer growth and team performance.'
    ),
  },
  {
    id: 'faq8',
    q: b('آیا داده‌های من ذخیره می‌شوند؟', 'Is my data saved?'),
    a: b(
      'اوربیت یک داشبورد نمایشی است و داده‌ها در حافظه مرورگر نگه داشته می‌شوند؛ بنابراین با بازخوانی صفحه، رکوردهای نمایشی به حالت اولیه برمی‌گردند. تنظیمات ظاهری و پروفایل در LocalStorage باقی می‌مانند.',
      'ORBIT is a demonstration dashboard, so records live in browser memory and return to their sample state on reload. Appearance settings and your profile persist in localStorage.'
    ),
  },
];

const DOCS = [
  {
    id: 'doc1',
    icon: Sparkles,
    title: b('شروع سریع', 'Getting started'),
    desc: b('در ده دقیقه با ساختار داشبورد و صفحات اصلی آشنا شوید.', 'Get familiar with the dashboard structure and core pages in ten minutes.'),
    points: [
      b('از نمای کلی شروع کنید و شاخص‌های اصلی کسب‌وکار را مرور کنید.', 'Start on Overview and review the headline business metrics.'),
      b('با جستجوی سراسری (⌘K) سریع بین صفحه‌ها جابه‌جا شوید.', 'Use global search (⌘K) to jump between pages quickly.'),
      b('زبان و پوسته را از سربرگ متناسب با محیط کار خود تنظیم کنید.', 'Set language and theme from the header to match your environment.'),
    ],
  },
  {
    id: 'doc2',
    icon: BookOpen,
    title: b('مدیریت داده‌ها', 'Managing your data'),
    desc: b('افزودن، ویرایش و حذف مشتریان، محصولات، سفارش‌ها و تراکنش‌ها.', 'Create, edit and remove customers, products, orders and transactions.'),
    points: [
      b('هر جدول جستجو، فیلتر، مرتب‌سازی و صفحه‌بندی مستقل دارد.', 'Every table has independent search, filters, sorting and pagination.'),
      b('فرم‌ها ورودی‌ها را اعتبارسنجی می‌کنند و خطا را کنار همان فیلد نشان می‌دهند.', 'Forms validate input and show errors beside the relevant field.'),
      b('حذف هر رکورد ابتدا تأیید می‌گیرد تا از حذف ناخواسته جلوگیری شود.', 'Deleting a record always asks for confirmation first.'),
    ],
  },
  {
    id: 'doc3',
    icon: LifeBuoy,
    title: b('تیم و دسترسی‌ها', 'Team & permissions'),
    desc: b('اعضای تیم را سازمان‌دهی کنید و وظایف را بین آن‌ها تقسیم کنید.', 'Organise your team and distribute work across members.'),
    points: [
      b('برای هر عضو نقش و دپارتمان مشخص کنید تا فیلترها دقیق‌تر شوند.', 'Assign a role and department to each member for precise filtering.'),
      b('اعضای تیم را به پروژه‌ها اضافه کنید و وظایف را به آن‌ها بسپارید.', 'Add members to projects and assign them tasks.'),
      b('وضعیت اعضا (فعال، مرخصی) در شمارنده‌های تیم خلاصه می‌شود.', 'Member status (active, on leave) rolls up into the team summary.'),
    ],
  },
];

const SUBJECTS = [
  { value: 'technical', labelKey: 'help.subjectTechnical' },
  { value: 'billing', labelKey: 'help.subjectBilling' },
  { value: 'feedback', labelKey: 'help.subjectFeedback' },
  { value: 'other', labelKey: 'help.subjectOther' },
];

export default function Help() {
  const { t, loc } = useLanguage();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState('faq1');
  const [doc, setDoc] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', subject: 'technical', message: '' });
  const [errors, setErrors] = useState({});
  const contactRef = useRef(null);
  const nameRef = useRef(null);

  const term = query.trim().toLowerCase();
  const visibleFaqs = useMemo(
    () =>
      FAQS.filter(
        (item) =>
          !term ||
          [item.q.fa, item.q.en, item.a.fa, item.a.en].join(' ').toLowerCase().includes(term)
      ),
    [term]
  );

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const focusContact = () => {
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => nameRef.current?.focus(), 350);
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = t('common.invalidEmail');
    if (form.message.trim().length < 10) nextErrors.message = t('help.messagePlaceholder');
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    toast({ title: t('help.sent'), description: t('help.sentDesc') });
    setForm({ name: '', email: '', subject: 'technical', message: '' });
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title={t('help.title')}
        description={t('help.description')}
        actions={
          <Button variant="secondary" icon={LifeBuoy} onClick={focusContact}>
            {t('help.contactAction')}
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('help.faqTitle')}
            subtitle={t('help.faqDesc')}
            action={
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder={t('common.searchPlaceholder')}
                className="w-full sm:w-64"
              />
            }
          />
          <div className="px-5 py-2">
            {visibleFaqs.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title={t('help.faqEmpty')}
                description={t('help.faqEmptyDesc')}
                action={
                  <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                    {t('help.clearSearch')}
                  </Button>
                }
              />
            ) : (
              visibleFaqs.map((item) => {
                const open = openFaq === item.id;
                return (
                  <div key={item.id} className="border-b border-line last:border-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : item.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-3 py-3.5 text-start"
                    >
                      <span className="text-[13px] font-medium text-ink">{loc(item.q)}</span>
                      <ChevronDown
                        size={16}
                        className={cn('shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')}
                      />
                    </button>
                    {open ? <p className="pb-4 pe-6 text-[12.5px] leading-relaxed text-ink-2">{loc(item.a)}</p> : null}
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <div ref={contactRef} id="contact" className="scroll-mt-24">
          <Card>
            <CardHeader title={t('help.contactTitle')} subtitle={t('help.contactDesc')} />
            <form onSubmit={submit} className="space-y-4 p-5" noValidate>
              <Field label={t('help.name')} required error={errors.name} htmlFor="support-name">
                <Input
                  id="support-name"
                  ref={nameRef}
                  value={form.name}
                  onChange={(event) => setField('name', event.target.value)}
                  invalid={Boolean(errors.name)}
                  placeholder={t('help.name')}
                />
              </Field>
              <Field label={t('help.email')} required error={errors.email} htmlFor="support-email">
                <Input
                  id="support-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setField('email', event.target.value)}
                  invalid={Boolean(errors.email)}
                  placeholder="name@company.com"
                  dir="ltr"
                />
              </Field>
              <Field label={t('help.subject')} htmlFor="support-subject">
                <Select
                  id="support-subject"
                  value={form.subject}
                  onChange={(event) => setField('subject', event.target.value)}
                  options={SUBJECTS.map((item) => ({ value: item.value, label: t(item.labelKey) }))}
                />
              </Field>
              <Field label={t('help.message')} required error={errors.message} htmlFor="support-message">
                <Textarea
                  id="support-message"
                  rows={4}
                  value={form.message}
                  onChange={(event) => setField('message', event.target.value)}
                  invalid={Boolean(errors.message)}
                  placeholder={t('help.messagePlaceholder')}
                />
              </Field>
              <Button type="submit" icon={Send} className="w-full">
                {t('help.send')}
              </Button>
            </form>
          </Card>
          </div>

          <Card>
            <CardHeader title={t('common.helpSupport')} />
            <div className="space-y-3 p-5">
              <div className="flex items-start gap-3">
                <span className="tint-blue inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <Mail size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-muted">{t('help.supportEmail')}</p>
                  <a href="mailto:support@orbit.app" className="text-[13px] font-medium text-ink hover:text-accent" dir="ltr">
                    support@orbit.app
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="tint-purple inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <Clock size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-muted">{t('help.supportHours')}</p>
                  <p className="text-[13px] font-medium text-ink">{t('help.supportHoursValue')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="tint-warning inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <Zap size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-muted">{t('help.responseTime')}</p>
                  <p className="text-[13px] font-medium text-ink">{t('help.responseTimeValue')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                <p className="text-[11px] font-medium text-ink-2">{t('help.statusValue')}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title={t('help.docsTitle')} subtitle={t('help.docsDesc')} />
        <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {DOCS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDoc(item)}
                className="group rounded-xl border border-line bg-card p-4 text-start transition-colors hover:border-line-strong"
              >
                <span className="tint-accent inline-flex h-9 w-9 items-center justify-center rounded-xl">
                  <Icon size={17} />
                </span>
                <p className="mt-3 text-[13px] font-semibold text-ink">{loc(item.title)}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{loc(item.desc)}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                  {t('help.readArticle')}
                  <ChevronDown size={13} className="-rotate-90 rtl:rotate-90" />
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Modal
        open={Boolean(doc)}
        onClose={() => setDoc(null)}
        title={doc ? loc(doc.title) : ''}
        description={doc ? loc(doc.desc) : ''}
        icon={BookOpen}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDoc(null)}>
              {t('help.close')}
            </Button>
            <Button
              icon={Mail}
              onClick={() => {
                setDoc(null);
                focusContact();
              }}
            >
              {t('help.goToContact')}
            </Button>
          </>
        }
      >
        {doc ? (
          <ul className="space-y-3">
            {doc.points.map((point, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
                <span className="text-[13px] leading-relaxed text-ink-2">{loc(point)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Modal>
    </div>
  );
}
