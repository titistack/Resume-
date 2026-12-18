import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pick } from '../lib/bilingual';

const modules = import.meta.glob('../data/translations/*.js', { eager: true });
const dictionaries = Object.entries(modules).reduce((acc, [path, mod]) => {
  const name = path.split('/').pop().replace(/\.js$/, '');
  if (name.startsWith('_')) return acc;
  const namespace = mod.default ?? {};
  acc[name] = namespace;
  // Namespaces that group their keys (common.js exposes nav/status/roles/…) are also
  // merged at the root so `t('nav.overview')` resolves next to `t('common.cancel')`.
  Object.entries(namespace).forEach(([key, value]) => {
    const isBilingualLeaf = value && typeof value === 'object' && ('fa' in value || 'en' in value);
    if (value && typeof value === 'object' && !isBilingualLeaf) {
      acc[key] = { ...(acc[key] || {}), ...value };
    }
  });
  return acc;
}, {});

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => (localStorage.getItem('orbit.lang') === 'en' ? 'en' : 'fa'));
  const [dateFormat, setDateFormat] = useState(() => localStorage.getItem('orbit.dateFormat') || 'auto');
  const [timeFormat, setTimeFormat] = useState(() => localStorage.getItem('orbit.timeFormat') || '24h');

  const dir = lang === 'fa' ? 'rtl' : 'ltr';
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US';
  const isRtl = dir === 'rtl';
  const calendar =
    dateFormat === 'gregorian'
      ? 'gregory'
      : dateFormat === 'jalali'
        ? 'persian'
        : lang === 'fa'
          ? 'persian'
          : 'gregory';

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
    localStorage.setItem('orbit.lang', lang);
  }, [lang, dir]);

  useEffect(() => {
    localStorage.setItem('orbit.dateFormat', dateFormat);
  }, [dateFormat]);

  useEffect(() => {
    localStorage.setItem('orbit.timeFormat', timeFormat);
  }, [timeFormat]);

  const t = useCallback(
    (key, vars) => {
      const parts = String(key).split('.');
      let node = dictionaries;
      for (const part of parts) {
        node = node?.[part];
        if (node == null) break;
      }
      let text = typeof node === 'object' && node !== null ? node[lang] ?? node.en : node;
      if (typeof text !== 'string') text = key;
      if (vars) {
        Object.entries(vars).forEach(([name, value]) => {
          text = text.split(`{${name}}`).join(String(value));
        });
      }
      return text;
    },
    [lang]
  );

  const loc = useCallback((value) => pick(value, lang), [lang]);

  const numberFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const compactFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }),
    [locale]
  );
  const percentFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }),
    [locale]
  );
  const relativeFormatter = useMemo(() => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }), [locale]);

  const formatNumber = useCallback(
    (value) => {
      const number = Number(value);
      if (value === null || value === undefined || Number.isNaN(number)) return '—';
      return numberFormatter.format(number);
    },
    [numberFormatter]
  );

  const formatCompact = useCallback(
    (value) => {
      const number = Number(value);
      if (Number.isNaN(number)) return '—';
      return compactFormatter.format(number);
    },
    [compactFormatter]
  );

  const formatCurrency = useCallback(
    (value, options = {}) => {
      const number = Number(value);
      if (value === null || value === undefined || Number.isNaN(number)) return '—';
      const absolute = Math.abs(number);
      const text = options.compact ? compactFormatter.format(absolute) : numberFormatter.format(absolute);
      const sign = number < 0 ? '-' : '';
      return lang === 'fa' ? `${sign}${text} تومان` : `${sign}$${text}`;
    },
    [compactFormatter, numberFormatter, lang]
  );

  const formatPercent = useCallback(
    (value, options = {}) => {
      const number = Number(value) || 0;
      const text = percentFormatter.format(number / 100);
      if (options.sign && number > 0) return `+${text}`;
      return text;
    },
    [percentFormatter]
  );

  const formatDate = useCallback(
    (value, options = {}) => {
      if (!value) return '—';
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      return new Intl.DateTimeFormat(locale, {
        calendar,
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...options,
      }).format(date);
    },
    [locale, calendar]
  );

  const formatDateShort = useCallback(
    (value) => formatDate(value, { day: 'numeric', month: 'short', year: undefined }),
    [formatDate]
  );

  const formatMonth = useCallback(
    (value) => formatDate(value, { day: undefined, month: 'long', year: 'numeric' }),
    [formatDate]
  );

  const formatWeekday = useCallback(
    (value) => formatDate(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    [formatDate]
  );

  const formatTime = useCallback(
    (value) => {
      if (!value) return '—';
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: timeFormat === '12h',
      }).format(date);
    },
    [locale, timeFormat]
  );

  const formatRelative = useCallback(
    (value) => {
      if (!value) return '—';
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      const seconds = (date.getTime() - Date.now()) / 1000;
      const absolute = Math.abs(seconds);
      if (absolute < 60) return relativeFormatter.format(Math.round(seconds), 'second');
      if (absolute < 3600) return relativeFormatter.format(Math.round(seconds / 60), 'minute');
      if (absolute < 86400) return relativeFormatter.format(Math.round(seconds / 3600), 'hour');
      if (absolute < 604800) return relativeFormatter.format(Math.round(seconds / 86400), 'day');
      return formatDate(value);
    },
    [relativeFormatter, formatDate]
  );

  const formatDigits = useCallback(
    (value) => {
      const text = String(value ?? '');
      if (lang !== 'fa') return text;
      return text.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang((current) => (current === 'fa' ? 'en' : 'fa')),
      dir,
      isRtl,
      locale,
      calendar,
      t,
      loc,
      formatNumber,
      formatCompact,
      formatCurrency,
      formatPercent,
      formatDate,
      formatDateShort,
      formatMonth,
      formatWeekday,
      formatTime,
      formatRelative,
      formatDigits,
      dateFormat,
      setDateFormat,
      timeFormat,
      setTimeFormat,
    }),
    [
      lang,
      dir,
      isRtl,
      locale,
      calendar,
      t,
      loc,
      formatNumber,
      formatCompact,
      formatCurrency,
      formatPercent,
      formatDate,
      formatDateShort,
      formatMonth,
      formatWeekday,
      formatTime,
      formatRelative,
      formatDigits,
      dateFormat,
      timeFormat,
    ]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
