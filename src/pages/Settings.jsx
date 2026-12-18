import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, Check, Globe, Palette, Save, Settings as SettingsIcon, User } from 'lucide-react';
import { cn } from '../lib/cn';
import { b } from '../lib/bilingual';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme, ACCENTS } from '../contexts/ThemeContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import Toggle from '../components/common/Toggle';
import Avatar from '../components/common/Avatar';
import { Field, Input } from '../components/common/Field';
import StatusBadge from '../components/common/StatusBadge';

const TABS = [
  { id: 'general', icon: Globe, labelKey: 'settings.tabs.general' },
  { id: 'appearance', icon: Palette, labelKey: 'settings.tabs.appearance' },
  { id: 'notifications', icon: Bell, labelKey: 'settings.tabs.notifications' },
  { id: 'profile', icon: User, labelKey: 'settings.tabs.profile' },
];

const NOTIFICATION_ROWS = [
  { key: 'email', titleKey: 'settings.notifications.email', descKey: 'settings.notifications.emailDesc' },
  { key: 'inApp', titleKey: 'settings.notifications.inApp', descKey: 'settings.notifications.inAppDesc' },
  { key: 'orders', titleKey: 'settings.notifications.orders', descKey: 'settings.notifications.ordersDesc' },
  { key: 'projects', titleKey: 'settings.notifications.projects', descKey: 'settings.notifications.projectsDesc' },
  { key: 'marketing', titleKey: 'settings.notifications.marketing', descKey: 'settings.notifications.marketingDesc' },
];

const AVATAR_TONES = [0, 1, 2, 3, 4, 5];

function SettingRow({ title, description, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-4 first:pt-0 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        {description ? <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{description}</p> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ThemePreviewCard({ mode, active, onSelect, label }) {
  const dark = mode === 'dark';
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'group rounded-2xl border p-3 text-start transition-all duration-200',
        active ? 'border-accent bg-card' : 'border-line bg-card hover:border-line-strong'
      )}
    >
      <div className={cn('rounded-xl border p-2', dark ? 'border-[#242938] bg-[#0B0D14]' : 'border-[#E6E8F1] bg-[#F4F5FA]')}>
        <div className="flex gap-1.5">
          <div className={cn('h-9 w-9 rounded-lg', dark ? 'bg-[#101320]' : 'border border-[#E6E8F1] bg-white')} />
          <div className="flex-1 space-y-1 pt-1">
            <div className={cn('h-2 w-2/3 rounded-full', dark ? 'bg-[#242938]' : 'bg-[#E1E5F0]')} />
            <div className={cn('h-2 w-1/2 rounded-full', dark ? 'bg-[#242938]' : 'bg-[#E1E5F0]')} />
          </div>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className={cn('h-7 rounded-md', dark ? 'bg-[#151824]' : 'border border-[#E6E8F1] bg-white')}
            />
          ))}
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between px-1">
        <span className="text-[12px] font-medium text-ink">{label}</span>
        <span
          className={cn(
            'inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border',
            active ? 'border-transparent brand-gradient text-[#07101f]' : 'border-line text-transparent'
          )}
        >
          <Check size={11} strokeWidth={3} />
        </span>
      </div>
    </button>
  );
}

export default function Settings() {
  const {
    t,
    lang,
    setLang,
    loc,
    dateFormat,
    setDateFormat,
    timeFormat,
    setTimeFormat,
    formatDigits,
  } = useLanguage();
  const { theme, setTheme, accent, setAccent } = useTheme();
  const { profile, updateProfile, notificationPrefs, setNotificationPref } = useData();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const [tab, setTab] = useState(() => (TABS.some((item) => item.id === tabParam) ? tabParam : 'general'));

  useEffect(() => {
    if (tabParam && TABS.some((item) => item.id === tabParam)) setTab(tabParam);
  }, [tabParam]);

  const changeTab = (id) => {
    setTab(id);
    setSearchParams(id === 'general' ? {} : { tab: id }, { replace: true });
  };

  const [form, setForm] = useState(() => ({
    name: loc(profile.name),
    email: profile.email,
    phone: profile.phone,
    role: loc(profile.role),
    tone: profile.tone ?? 0,
  }));
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const resetForm = () => {
    setForm({
      name: loc(profile.name),
      email: profile.email,
      phone: profile.phone,
      role: loc(profile.role),
      tone: profile.tone ?? 0,
    });
    setErrors({});
  };

  const saveProfile = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = t('common.invalidEmail');
    if (!form.phone.trim()) nextErrors.phone = t('common.required');
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    updateProfile({
      name: b(form.name.trim(), form.name.trim()),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: b(form.role.trim() || loc(profile.role), form.role.trim() || loc(profile.role)),
      tone: form.tone,
    });
    toast({ title: t('settings.profile.saved'), description: t('settings.profile.savedDesc') });
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('settings.title')} description={t('settings.description')} />

      <div className="grid gap-4 lg:grid-cols-[230px_1fr] lg:gap-6">
        <Card className="h-fit p-2 lg:sticky lg:top-24">
          <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col" aria-label={t('settings.title')}>
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => changeTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors',
                    active ? 'nav-active' : 'text-ink-2 hover:bg-elevated hover:text-ink'
                  )}
                >
                  <Icon size={16} className={active ? 'text-accent' : 'text-muted'} />
                  {t(item.labelKey)}
                </button>
              );
            })}
          </nav>
        </Card>

        <div className="min-w-0 space-y-4">
          {tab === 'general' ? (
            <Card>
              <CardHeader title={t('settings.general.title')} subtitle={t('settings.general.desc')} />
              <div className="px-5 py-4">
                <SettingRow title={t('settings.general.language')} description={t('settings.general.languageDesc')}>
                  <Select
                    className="w-full sm:w-56"
                    value={lang}
                    onChange={(event) => setLang(event.target.value)}
                    options={[
                      { value: 'fa', label: t('common.persian') },
                      { value: 'en', label: t('common.english') },
                    ]}
                  />
                </SettingRow>
                <SettingRow title={t('settings.general.dateFormat')} description={t('settings.general.dateFormatDesc')}>
                  <Select
                    className="w-full sm:w-56"
                    value={dateFormat}
                    onChange={(event) => setDateFormat(event.target.value)}
                    options={[
                      { value: 'auto', label: t('settings.general.auto') },
                      { value: 'jalali', label: t('settings.general.jalali') },
                      { value: 'gregorian', label: t('settings.general.gregorian') },
                    ]}
                  />
                </SettingRow>
                <SettingRow title={t('settings.general.timeFormat')} description={t('settings.general.timeFormatDesc')}>
                  <Select
                    className="w-full sm:w-56"
                    value={timeFormat}
                    onChange={(event) => setTimeFormat(event.target.value)}
                    options={[
                      { value: '24h', label: t('settings.general.h24') },
                      { value: '12h', label: t('settings.general.h12') },
                    ]}
                  />
                </SettingRow>
                <p className="mt-4 rounded-xl border border-line bg-card px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
                  {t('settings.general.instantNote')}
                </p>
              </div>
            </Card>
          ) : null}

          {tab === 'appearance' ? (
            <>
              <Card>
                <CardHeader title={t('settings.appearance.theme')} subtitle={t('settings.appearance.themeDesc')} />
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  <ThemePreviewCard
                    mode="dark"
                    active={theme === 'dark'}
                    onSelect={() => setTheme('dark')}
                    label={t('settings.appearance.dark')}
                  />
                  <ThemePreviewCard
                    mode="light"
                    active={theme === 'light'}
                    onSelect={() => setTheme('light')}
                    label={t('settings.appearance.light')}
                  />
                </div>
              </Card>

              <Card>
                <CardHeader title={t('settings.appearance.accent')} subtitle={t('settings.appearance.accentDesc')} />
                <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
                  {ACCENTS.map((option) => {
                    const active = accent === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setAccent(option.id)}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border p-2.5 text-start transition-colors',
                          active ? 'border-accent bg-card' : 'border-line hover:bg-card'
                        )}
                      >
                        <span
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#07101f]"
                          style={{ backgroundImage: `linear-gradient(135deg, ${option.from}, ${option.to})` }}
                        >
                          {active ? <Check size={14} strokeWidth={3} /> : null}
                        </span>
                        <span className="truncate text-[12px] font-medium text-ink">{t(option.labelKey)}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="px-5 pb-4 text-[11px] text-muted">{t('settings.appearance.savedNote')}</p>
              </Card>

              <Card>
                <CardHeader title={t('settings.appearance.preview')} subtitle={t('settings.appearance.previewDesc')} />
                <div className="space-y-4 p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={loc(profile.name)} tone={profile.tone} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{loc(profile.name)}</p>
                      <p className="truncate text-[11px] text-muted">{t('settings.appearance.sampleText')}</p>
                    </div>
                    <StatusBadge status="active" className="ms-auto" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm">{t('settings.appearance.sampleButton')}</Button>
                    <Button size="sm" variant="secondary">
                      {t('common.cancel')}
                    </Button>
                    <span className="tint-accent rounded-xl px-2.5 py-1.5 text-xs font-medium">
                      {t('settings.appearance.sampleChip')}
                    </span>
                  </div>
                </div>
              </Card>
            </>
          ) : null}

          {tab === 'notifications' ? (
            <Card>
              <CardHeader title={t('settings.notifications.title')} subtitle={t('settings.notifications.desc')} />
              <div className="px-5 py-4">
                {NOTIFICATION_ROWS.map((row) => (
                  <SettingRow key={row.key} title={t(row.titleKey)} description={t(row.descKey)}>
                    <Toggle
                      checked={Boolean(notificationPrefs[row.key])}
                      onChange={(value) => setNotificationPref(row.key, value)}
                      label={t(row.titleKey)}
                    />
                  </SettingRow>
                ))}
                <p className="mt-4 rounded-xl border border-line bg-card px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
                  {t('settings.notifications.note')}
                </p>
              </div>
            </Card>
          ) : null}

          {tab === 'profile' ? (
            <Card>
              <CardHeader
                title={t('settings.profile.title')}
                subtitle={t('settings.profile.desc')}
                action={<SettingsIcon size={16} className="text-muted" />}
              />
              <div className="space-y-5 p-5">
                <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4 sm:flex-row sm:items-center">
                  <Avatar name={form.name || loc(profile.name)} tone={form.tone} size="xl" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-ink">{t('settings.profile.avatar')}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{t('settings.profile.avatarDesc')}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {AVATAR_TONES.map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setField('tone', tone)}
                          aria-label={`${t('settings.profile.avatar')} ${tone + 1}`}
                          aria-pressed={form.tone === tone}
                          className={cn(
                            'rounded-full p-0.5 transition-all',
                            form.tone === tone ? 'ring-2 ring-accent' : 'ring-1 ring-transparent hover:ring-line-strong'
                          )}
                        >
                          <Avatar name={form.name || loc(profile.name)} tone={tone} size="sm" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('settings.profile.fullName')} required error={errors.name} htmlFor="profile-name">
                    <Input
                      id="profile-name"
                      value={form.name}
                      onChange={(event) => setField('name', event.target.value)}
                      invalid={Boolean(errors.name)}
                      placeholder={t('settings.profile.fullName')}
                    />
                  </Field>
                  <Field label={t('settings.profile.email')} required error={errors.email} htmlFor="profile-email">
                    <Input
                      id="profile-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => setField('email', event.target.value)}
                      invalid={Boolean(errors.email)}
                      placeholder="name@company.com"
                      dir="ltr"
                    />
                  </Field>
                  <Field label={t('settings.profile.phone')} required error={errors.phone} htmlFor="profile-phone">
                    <Input
                      id="profile-phone"
                      value={form.phone}
                      onChange={(event) => setField('phone', event.target.value)}
                      invalid={Boolean(errors.phone)}
                      placeholder="+98 ..."
                      dir="ltr"
                    />
                  </Field>
                  <Field label={t('settings.profile.role')} htmlFor="profile-role">
                    <Input
                      id="profile-role"
                      value={form.role}
                      onChange={(event) => setField('role', event.target.value)}
                      placeholder={t('settings.profile.role')}
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                  <p className="text-[11px] text-muted">
                    {profile.email} · {formatDigits(profile.phone)}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={resetForm}>
                      {t('settings.profile.reset')}
                    </Button>
                    <Button icon={Save} onClick={saveProfile}>
                      {t('settings.profile.save')}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
