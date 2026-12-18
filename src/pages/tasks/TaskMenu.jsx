import { CheckCircle2, CircleDashed, MoreHorizontal, Pencil, Timer, Trash2 } from 'lucide-react';
import Menu, { MenuItem, MenuSeparator } from '../../components/common/Menu';
import { useLanguage } from '../../contexts/LanguageContext';

const MOVE_ACTIONS = [
  { status: 'todo', labelKey: 'tasks.moveToTodo', icon: CircleDashed },
  { status: 'in_progress', labelKey: 'tasks.moveToInProgress', icon: Timer },
  { status: 'done', labelKey: 'tasks.moveToDone', icon: CheckCircle2 },
];

/** Shared row/card action menu: edit, move to another status, delete. */
export default function TaskMenu({ task, onEdit, onDelete, onMove }) {
  const { t } = useLanguage();
  return (
    <Menu
      trigger={
        <button type="button" className="icon-btn h-8 w-8" aria-label={t('common.actions')}>
          <MoreHorizontal size={16} />
        </button>
      }
    >
      {({ close }) => (
        <>
          <MenuItem
            icon={Pencil}
            onClick={() => {
              close();
              onEdit(task);
            }}
          >
            {t('common.edit')}
          </MenuItem>
          <MenuSeparator />
          {MOVE_ACTIONS.filter((item) => item.status !== task.status).map((item) => (
            <MenuItem
              key={item.status}
              icon={item.icon}
              onClick={() => {
                close();
                onMove(task, item.status);
              }}
            >
              {t(item.labelKey)}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem
            icon={Trash2}
            danger
            onClick={() => {
              close();
              onDelete(task);
            }}
          >
            {t('common.delete')}
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
