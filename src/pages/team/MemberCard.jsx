import { CalendarDays, Eye, MoreVertical, Pencil, Phone, Trash2 } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Menu, { MenuItem } from '../../components/common/Menu';
import { useLanguage } from '../../contexts/LanguageContext';

export default function MemberCard({ member, onView, onEdit, onRemove }) {
  const { t, loc, formatDate, formatDigits } = useLanguage();

  return (
    <div className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <Avatar name={loc(member.name)} tone={member.tone} size="lg" />
        <Menu
          trigger={
            <button type="button" className="icon-btn -me-1.5" aria-label={t('common.actions')}>
              <MoreVertical size={16} />
            </button>
          }
          width="w-52"
        >
          {(close) => (
            <>
              <MenuItem
                icon={Eye}
                onClick={() => {
                  close();
                  onView(member);
                }}
              >
                {t('team.viewMember')}
              </MenuItem>
              <MenuItem
                icon={Pencil}
                onClick={() => {
                  close();
                  onEdit(member);
                }}
              >
                {t('team.editMember')}
              </MenuItem>
              <MenuItem
                icon={Trash2}
                danger
                onClick={() => {
                  close();
                  onRemove(member);
                }}
              >
                {t('team.removeMember')}
              </MenuItem>
            </>
          )}
        </Menu>
      </div>

      <div className="mt-3 min-w-0">
        <p className="truncate text-[15px] font-semibold tracking-tight text-ink">{loc(member.name)}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{t('roles.' + member.role)}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="tint-neutral rounded-full px-2.5 py-1 text-[11px] font-medium">
            {t('departments.' + member.department)}
          </span>
          <StatusBadge status={member.status} />
        </div>
      </div>

      <p className="mt-3 truncate text-[13px] text-ink-2" dir="ltr">
        {member.email}
      </p>
      {member.bio ? <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{loc(member.bio)}</p> : null}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-muted">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Phone size={12} className="shrink-0" />
          <span className="truncate tnum" dir="ltr">
            {formatDigits(member.phone)}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <CalendarDays size={12} />
          {formatDate(member.joined)}
        </span>
      </div>
    </div>
  );
}
