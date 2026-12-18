import { useEffect, useState } from 'react';
import { Check, FolderKanban } from 'lucide-react';
import { b } from '../../lib/bilingual';
import { cn } from '../../lib/cn';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { Field, Input, Textarea } from '../../components/common/Field';
import Avatar from '../../components/common/Avatar';
import { useLanguage } from '../../contexts/LanguageContext';

const CATEGORIES = ['branding', 'web', 'mobile', 'marketing', 'product', 'research', 'content'];
const STATUSES = ['planning', 'in_progress', 'on_hold', 'completed'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

/** ISO string -> yyyy-mm-dd value for <input type="date"> (local calendar day). */
export const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function ProjectFormModal({ open, onClose, project, team, onSubmit }) {
  const { t, loc, formatPercent } = useLanguage();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('web');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('planning');
  const [priority, setPriority] = useState('medium');
  const [members, setMembers] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (project) {
      setName(loc(project.name));
      setCategory(project.category || 'web');
      setDescription(loc(project.description));
      setProgress(project.progress ?? 0);
      setStartDate(toDateInput(project.startDate));
      setDeadline(toDateInput(project.deadline));
      setStatus(project.status || 'planning');
      setPriority(project.priority || 'medium');
      setMembers(project.members || []);
    } else {
      setName('');
      setCategory('web');
      setDescription('');
      setProgress(0);
      setStartDate(toDateInput(new Date().toISOString()));
      setDeadline('');
      setStatus('planning');
      setPriority('medium');
      setMembers([]);
    }
    // Reset the form each time the modal opens (per project / blank for create).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, project]);

  const toggleMember = (id) => {
    setMembers((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    if (!name.trim()) next.name = t('common.required');
    if (!deadline) next.deadline = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    onSubmit({
      name: b(trimmedName, trimmedName),
      description: b(trimmedDescription, trimmedDescription),
      category,
      progress: Number(progress) || 0,
      startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
      deadline: new Date(deadline).toISOString(),
      status,
      priority,
      members,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={FolderKanban}
      title={project ? t('projects.editTitle') : t('projects.createTitle')}
      description={project ? t('projects.editDescription') : t('projects.createDescription')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {project ? t('common.saveChanges') : t('common.create')}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label={t('projects.projectName')} required error={errors.name} htmlFor="project-name" className="sm:col-span-2">
          <Input
            id="project-name"
            value={name}
            invalid={Boolean(errors.name)}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('projects.projectNamePlaceholder')}
          />
        </Field>

        <Field label={t('common.category')} htmlFor="project-category">
          <Select
            id="project-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            options={CATEGORIES.map((item) => ({ value: item, label: t(`projectCategories.${item}`) }))}
          />
        </Field>

        <Field label={t('common.status')} htmlFor="project-status">
          <Select
            id="project-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={STATUSES.map((item) => ({ value: item, label: t(`status.${item}`) }))}
          />
        </Field>

        <Field label={t('common.description')} htmlFor="project-description" className="sm:col-span-2">
          <Textarea
            id="project-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t('projects.descriptionPlaceholder')}
          />
        </Field>

        <Field label={t('projects.progress')} className="sm:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={progress}
              onChange={(event) => setProgress(Number(event.target.value))}
              className="h-1.5 w-full cursor-pointer"
              style={{ accentColor: 'var(--accent)' }}
              aria-label={t('projects.progress')}
            />
            <span className="w-12 shrink-0 text-end text-xs font-semibold text-ink tnum">{formatPercent(progress)}</span>
          </div>
        </Field>

        <Field label={t('projects.startDate')} htmlFor="project-start-date">
          <Input id="project-start-date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
        </Field>

        <Field label={t('projects.deadline')} required error={errors.deadline} htmlFor="project-deadline">
          <Input
            id="project-deadline"
            type="date"
            value={deadline}
            invalid={Boolean(errors.deadline)}
            onChange={(event) => setDeadline(event.target.value)}
          />
        </Field>

        <Field label={t('common.priority')} htmlFor="project-priority">
          <Select
            id="project-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            options={PRIORITIES.map((item) => ({ value: item, label: t(`priority.${item}`) }))}
          />
        </Field>

        <Field label={t('projects.members')} hint={t('projects.selectMembers')} className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {team.map((member) => {
              const selected = members.includes(member.id);
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleMember(member.id)}
                  aria-pressed={selected}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border py-1 pe-3 ps-1.5 text-[12px] font-medium transition-colors',
                    selected
                      ? 'border-accent bg-elevated text-ink'
                      : 'border-line text-ink-2 hover:bg-elevated hover:text-ink'
                  )}
                >
                  <Avatar name={loc(member.name)} tone={member.tone} size="xs" />
                  {loc(member.name)}
                  {selected ? <Check size={13} className="text-accent" /> : null}
                </button>
              );
            })}
          </div>
        </Field>
      </form>
    </Modal>
  );
}
