import { useNavigate } from 'react-router-dom';
import { ChevronDown, LifeBuoy, Palette, Settings, User } from 'lucide-react';
import Menu, { MenuItem, MenuSeparator } from '../common/Menu';
import Avatar from '../common/Avatar';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';

export default function ProfileMenu() {
  const { t, loc } = useLanguage();
  const { profile } = useData();
  const navigate = useNavigate();

  return (
    <Menu
      width="w-64"
      panelClassName="p-0 overflow-hidden"
      trigger={
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded-xl p-0.5 pe-1 transition-colors hover:bg-elevated"
          aria-label={t('common.profile')}
        >
          <Avatar name={loc(profile.name)} tone={profile.tone} size="sm" />
          <span className="hidden max-w-[110px] truncate text-xs font-medium text-ink sm:block">{loc(profile.name)}</span>
          <ChevronDown size={14} className="hidden text-muted sm:block" />
        </button>
      }
    >
      {({ close }) => (
        <div>
          <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <Avatar name={loc(profile.name)} tone={profile.tone} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{loc(profile.name)}</p>
              <p className="truncate text-[11px] text-muted">{profile.email}</p>
            </div>
          </div>
          <div className="p-1.5">
            <MenuItem
              icon={User}
              onClick={() => {
                navigate('/settings');
                close();
              }}
            >
              {t('common.profile')}
            </MenuItem>
            <MenuItem
              icon={Palette}
              onClick={() => {
                navigate('/settings?tab=appearance');
                close();
              }}
            >
              {t('common.preferences')}
            </MenuItem>
            <MenuItem
              icon={Settings}
              onClick={() => {
                navigate('/settings');
                close();
              }}
            >
              {t('nav.settings')}
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              icon={LifeBuoy}
              onClick={() => {
                navigate('/help');
                close();
              }}
            >
              {t('common.helpSupport')}
            </MenuItem>
          </div>
          <div className="border-t border-line px-4 py-2.5">
            <p className="text-[10px] text-muted">ORBIT v1.0 · {loc(profile.role)}</p>
          </div>
        </div>
      )}
    </Menu>
  );
}
