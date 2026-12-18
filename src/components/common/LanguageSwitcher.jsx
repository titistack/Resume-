import { Check, Globe } from 'lucide-react';
import Menu, { MenuItem } from './Menu';
import { useLanguage } from '../../contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <Menu
      width="w-44"
      trigger={
        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2 text-xs font-medium text-ink-2 transition-colors hover:bg-elevated hover:text-ink"
          aria-label={t('common.language')}
        >
          <Globe size={16} strokeWidth={1.9} />
          <span className="uppercase tracking-wide">{lang}</span>
        </button>
      }
    >
      {({ close }) => (
        <>
          <MenuItem
            icon={lang === 'fa' ? Check : undefined}
            onClick={() => {
              setLang('fa');
              close();
            }}
          >
            {t('common.persian')}
          </MenuItem>
          <MenuItem
            icon={lang === 'en' ? Check : undefined}
            onClick={() => {
              setLang('en');
              close();
            }}
          >
            {t('common.english')}
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
