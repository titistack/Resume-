import { useEffect, useState } from 'react';
import { ListTodo } from 'lucide-react';
import { b } from '../../lib/bilingual';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { Field, Input, Textarea } from '../../components/common/Field';
import { useLanguage } from '../../contexts/LanguageContext';
import { toDateInput } from '../projects/ProjectFormModal';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const STATUSES = ['todo', 'in_progress', 'done'];

export default function TaskFormModal({ open, onClose, task, team, projects, onSubmit }) {
  const { t, loc } = useLanguage();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (task) {
      setTitle(loc(task.title));
      setDescription(loc(task.description));
      setAssigneeId(task.assigneeId || '');
      setProjectId(task.projectId || '');
      setDueDate(toDateInput(task.dueDate));
      setPriority(task.priority || 'medium');
      setStatus(task.status || 'todo');
    } else {
      setTitle('');
      setDescription('');
      setAssigneeId('');
      setProjectId('');
      setDueDate(toDateInput(new Date().toISOString()));
      setPriority('medium');
      setStatus('todo');
    }
    // Reset the form each time the modal opens (per task / blank for create).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = {};
    if (!title.trim()) next.title = t('common.required');
    if (!assigneeId) next.assigneeId = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    onSubmit({
      title: b(trimmedTitle, trimmedTitle),
      description: b(trimmedDescription, trimmedDescription),
      assigneeId,
      projectId: projectId || null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : new Date().toISOString(),
      priority,
      status,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={ListTodo}
      title={task ? t('tasks.editTitle') : t('tasks.createTitle')}
      description={task ? t('tasks.editDescription') : t('tasks.createDescription')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {task ? t('common.saveChanges') : t('common.create')}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label={t('tasks.taskTitle')} required error={errors.title} htmlFor="task-title" className="sm:col-span-2">
          <Input
            id="task-title"
            value={title}
            invalid={Boolean(errors.title)}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t('tasks.taskTitlePlaceholder')}
          />
        </Field>

        <Field label={t('common.description')} htmlFor="task-description" className="sm:col-span-2">
          <Textarea
            id="task-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t('tasks.descriptionPlaceholder')}
          />
        </Field>

        <Field label={t('tasks.assignee')} required error={errors.assigneeId} htmlFor="task-assignee">
          <Select
            id="task-assignee"
            value={assigneeId}
            aria-invalid={Boolean(errors.assigneeId)}
            onChange={(event) => setAssigneeId(event.target.value)}
            options={[
              { value: '', label: t('tasks.selectAssignee') },
              ...team.map((member) => ({ value: member.id, label: loc(member.name) })),
            ]}
          />
        </Field>

        <Field label={t('tasks.project')} htmlFor="task-project">
          <Select
            id="task-project"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            options={[
              { value: '', label: t('tasks.selectProject') },
              ...projects.map((project) => ({ value: project.id, label: loc(project.name) })),
            ]}
          />
        </Field>

        <Field label={t('tasks.dueDate')} htmlFor="task-due-date">
          <Input id="task-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </Field>

        <Field label={t('common.priority')} htmlFor="task-priority">
          <Select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            options={PRIORITIES.map((item) => ({ value: item, label: t(`priority.${item}`) }))}
          />
        </Field>

        <Field label={t('common.status')} htmlFor="task-status" className="sm:col-span-2">
          <Select
            id="task-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={STATUSES.map((item) => ({ value: item, label: t(`status.${item}`) }))}
          />
        </Field>
      </form>
    </Modal>
  );
}
