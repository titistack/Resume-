import { useLocation } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { NAV, flatNav } from '../../lib/navigation';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageSwitcher from '../common/LanguageSwitcher';
import ThemeToggle from '../common/ThemeToggle';
import NotificationMenu from './NotificationMenu';
import ProfileMenu from './ProfileMenu';

export default function Header({ onOpenSidebar, onOpenSearch }) {
  const { t } = useLanguage();
  const location = useLocation();
  const current = flatNav.find((item) => item.to === location.pathname) || flatNav[0];
  const section = NAV.find((group) => group.items.some((item) => item.to === current.to));

  return (
    <header className="header-surface sticky top-0 z-30 border-b border-line backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-2 px-5 sm:px-7 lg:px-9 xl:px-10">
        <button type="button" onClick={onOpenSidebar} className="icon-btn lg:hidden" aria-label={t('common.openMenu')}>
          <Menu size={20} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="hidden truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:block">
            {section ? t(section.section) : ''}
          </p>
          <h2 className="truncate text-[15px] font-semibold leading-tight text-ink">{t(current.key)}</h2>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden h-10 w-52 items-center gap-2 rounded-[14px] border border-line bg-bg px-3 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink-2 md:flex xl:w-72"
          >
            <Search size={15} />
            <span className="flex-1 truncate text-start">{t('common.searchEverywhere')}</span>
            <kbd className="rounded-md border border-line bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted">
              Ctrl K
            </kbd>
          </button>
          <button type="button" onClick={onOpenSearch} className="icon-btn md:hidden" aria-label={t('common.search')}>
            <Search size={18} />
          </button>

          <LanguageSwitcher />
          <ThemeToggle />
          <NotificationMenu />

          <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
