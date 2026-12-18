import { Bell, FolderKanban, Info, ShoppingBag, Users, UsersRound } from 'lucide-react';
import { cn } from '../../lib/cn';
import Menu from '../common/Menu';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';

const ICONS = {
  order: ShoppingBag,
  project: FolderKanban,
  customer: Users,
  team: UsersRound,
  system: Info,
};

const TONES = {
  order: 'tint-blue',
  project: 'tint-purple',
  customer: 'tint-pink',
  team: 'tint-success',
  system: 'tint-neutral',
};

export default function NotificationMenu() {
  const { t, loc, formatRelative, formatNumber } = useLanguage();
  const { notifications, unreadCount, markAllRead, markRead } = useData();

  return (
    <Menu
      width="w-[340px]"
      panelClassName="p-0 overflow-hidden"
      trigger={
        <button type="button" className="icon-btn relative" aria-label={t('common.notifications')}>
          <Bell size={18} strokeWidth={1.9} />
          {unreadCount > 0 ? (
            <span className="absolute end-2 top-2 h-2 w-2 rounded-full bg-pink ring-2 ring-bg" />
          ) : null}
        </button>
      }
    >
      {() => (
        <div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-ink">{t('common.notifications')}</p>
              {unreadCount > 0 ? (
                <span className="tint-pink rounded-full px-1.5 py-0.5 text-[10px] font-semibold tnum">
                  {formatNumber(unreadCount)}
                </span>
              ) : null}
            </div>
            <button type="button" onClick={markAllRead} className="text-[11px] font-medium text-accent hover:underline">
              {t('common.markAllRead')}
            </button>
          </div>

          <div className="max-h-[330px] overflow-y-auto p-1.5">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-muted">{t('common.noNotifications')}</p>
            ) : (
              notifications.map((item) => {
                const Icon = ICONS[item.type] || Info;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => markRead(item.id)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl p-2.5 text-start transition-colors hover:bg-card',
                      !item.read && 'bg-card'
                    )}
                  >
                    <span className={cn('mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', TONES[item.type] || TONES.system)}>
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-medium text-ink">{loc(item.title)}</span>
                        {!item.read ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-pink" /> : null}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted">
                        {loc(item.description)}
                      </span>
                      <span className="mt-1 block text-[10px] text-muted">{formatRelative(item.time)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </Menu>
  );
}
