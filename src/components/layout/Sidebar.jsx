import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronRight, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { NAV } from '../../lib/navigation';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import Avatar from '../common/Avatar';

function OrbitMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.1" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="currentColor" strokeWidth="1.4" transform="rotate(-28 12 12)" />
      <circle cx="19.4" cy="6.2" r="1.6" fill="currentColor" />
    </svg>
  );
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const { t, loc, formatNumber, isRtl } = useLanguage();
  const { profile, orders, tasks } = useData();
  const navigate = useNavigate();

  const pendingOrders = orders.filter((order) => order.status === 'pending' || order.status === 'processing').length;
  const openTasks = tasks.filter((task) => task.status !== 'done').length;
  const badges = { '/orders': pendingOrders, '/tasks': openTasks };

  const CollapseIcon = isRtl
    ? collapsed
      ? PanelRightOpen
      : PanelRightClose
    : collapsed
      ? PanelLeftOpen
      : PanelLeftClose;

  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-50 flex w-[272px] flex-col border-e border-line bg-surface transition-transform duration-300 lg:transition-[width]',
          collapsed ? 'lg:w-[84px]' : 'lg:w-[272px]',
          mobileOpen ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full'
        )}
        aria-label="Primary"
      >
        <div className={cn('flex h-16 shrink-0 items-center gap-3 border-b border-line px-4', collapsed && 'lg:justify-center lg:px-0')}>
          <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#07101f] shadow-[0_8px_20px_-12px_rgba(116,185,255,0.9)]">
            <OrbitMark size={19} />
          </span>
          <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
            <p className="text-[15px] font-bold leading-none tracking-[0.26em] text-ink">ORBIT</p>
            <p className="mt-1 text-[10px] font-medium tracking-wide text-muted">{t('sidebar.tagline')}</p>
          </div>
          <button type="button" onClick={onClose} className="icon-btn -me-2 lg:hidden" aria-label={t('common.closeMenu')}>
            <X size={18} />
          </button>
        </div>

        <nav className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
          {NAV.map((section) => (
            <div key={section.section} className="mb-5 last:mb-0">
              <p className={cn('mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted', collapsed && 'lg:hidden')}>
                {t(section.section)}
              </p>
              {collapsed ? <div className="mx-3 mb-2 hidden h-px bg-line lg:block" /> : null}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const badge = badges[item.to];
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200',
                            collapsed && 'lg:justify-center lg:px-0',
                            isActive ? 'nav-active' : 'text-ink-2 hover:bg-elevated hover:text-ink'
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={cn(
                                'absolute start-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-e-full bg-accent transition-opacity',
                                isActive ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                            <Icon
                              size={18}
                              strokeWidth={1.9}
                              className={cn('shrink-0 transition-colors', isActive ? 'text-accent' : 'text-muted group-hover:text-ink-2')}
                            />
                            <span className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>{t(item.key)}</span>
                            {badge ? (
                              <span
                                className={cn(
                                  'tint-accent rounded-full px-1.5 py-0.5 text-[10px] font-semibold tnum',
                                  collapsed && 'lg:hidden'
                                )}
                              >
                                {formatNumber(badge)}
                              </span>
                            ) : null}
                            {collapsed ? (
                              <span className="pointer-events-none absolute start-full z-50 ms-3 hidden whitespace-nowrap rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs font-medium text-ink opacity-0 shadow-lg transition-opacity group-hover:opacity-100 lg:block">
                                {t(item.key)}
                              </span>
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              onClose();
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl p-2 text-start transition-colors hover:bg-elevated',
              collapsed && 'lg:justify-center lg:p-0 lg:py-2'
            )}
          >
            <Avatar name={loc(profile.name)} tone={profile.tone} size="md" />
            <span className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
              <span className="block truncate text-[13px] font-semibold text-ink">{loc(profile.name)}</span>
              <span className="block truncate text-[11px] text-muted">{loc(profile.role)}</span>
            </span>
            {!collapsed ? <ChevronRight size={15} className="shrink-0 text-muted rtl:rotate-180" /> : null}
          </button>

          <button
            type="button"
            onClick={onToggle}
            className={cn(
              'mt-1 hidden w-full items-center gap-2 rounded-xl px-2 py-2 text-xs font-medium text-muted transition-colors hover:bg-elevated hover:text-ink lg:flex',
              collapsed && 'justify-center px-0'
            )}
            aria-label={collapsed ? t('common.expand') : t('common.collapse')}
            title={collapsed ? t('common.expand') : t('common.collapse')}
          >
            <CollapseIcon size={16} />
            <span className={cn(collapsed && 'hidden')}>{collapsed ? t('common.expand') : t('common.collapse')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
