import { useMemo } from 'react';
import { CalendarDays, Building2, Mail, Pencil, Phone, UserCheck, UserRound, Users } from 'lucide-react';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';

export default function MemberDetailsModal({ open, member, onClose, onEdit }) {
  const { t, loc, formatDate, formatDigits, formatNumber } = useLanguage();
  const { tasks, projects } = useData();

  const assigned = useMemo(
    () => (member ? tasks.filter((task) => task.assigneeId === member.id) : []),
    [tasks, member]
  );
  const completedCount = assigned.filter((task) => task.status === 'done').length;
  const activeProjects = useMemo(
    () => (member ? projects.filter((project) => project.members.includes(member.id) && project.status !== 'completed') : []),
    [projects, member]
  );

  if (!member) return null;

  const tiles = [
    { label: t('team.tasksAssigned'), value: formatNumber(assigned.length), icon: UserCheck },
    { label: t('team.tasksCompleted'), value: formatNumber(completedCount), icon: Users },
    { label: t('team.activeProjects'), value: formatNumber(activeProjects.length), icon: Building2 },
  ];

  const contacts = [
    { label: t('common.email'), value: member.email, icon: Mail, ltr: true },
    { label: t('common.phone'), value: formatDigits(member.phone), icon: Phone, ltr: true },
    { label: t('common.joined'), value: formatDate(member.joined), icon: CalendarDays },
    { label: t('common.department'), value: t('departments.' + member.department), icon: Building2 },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('team.memberDetails')}
      description={t('team.memberDetailsDesc')}
      icon={UserRound}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button icon={Pencil} onClick={() => onEdit(member)}>
            {t('team.editMember')}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-start">
          <Avatar name={loc(member.name)} tone={member.tone} size="xl" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold tracking-tight text-ink">{loc(member.name)}</h3>
            <p className="mt-0.5 text-[13px] text-muted">
              {t('roles.' + member.role)} · {t('departments.' + member.department)}
            </p>
            <div className="mt-2 flex justify-center sm:justify-start">
              <StatusBadge status={member.status} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div key={tile.label} className="rounded-xl border border-line bg-card p-3 text-center sm:p-4 sm:text-start">
                <span className="tint-accent inline-flex h-8 w-8 items-center justify-center rounded-xl">
                  <Icon size={15} />
                </span>
                <p className="mt-2 text-xl font-semibold tracking-tight text-ink tnum">{tile.value}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted">{tile.label}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-line bg-card p-4">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('team.contactInfo')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {contacts.map((contact) => {
              const Icon = contact.icon;
              return (
                <div key={contact.label} className="flex items-center gap-2.5">
                  <Icon size={15} className="shrink-0 text-muted" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted">{contact.label}</p>
                    <p className="truncate text-[13px] font-medium text-ink" dir={contact.ltr ? 'ltr' : undefined}>
                      {contact.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {member.bio ? (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('team.bio')}</p>
            <p className="text-[13px] leading-relaxed text-ink-2">{loc(member.bio)}</p>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
