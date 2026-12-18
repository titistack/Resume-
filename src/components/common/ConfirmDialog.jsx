import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, name = '' }) {
  const { t } = useLanguage();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || t('common.deleteTitle', { name })}
      icon={AlertTriangle}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel || t('common.confirmDelete')}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink-2">{description || t('common.deleteDescription')}</p>
    </Modal>
  );
}
