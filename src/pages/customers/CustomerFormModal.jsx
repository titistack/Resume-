import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { b } from '../../lib/bilingual';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { Field, Input } from '../../components/common/Field';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = { name: '', email: '', phone: '', city: '', status: 'active' };

export default function CustomerFormModal({ open, customer, onClose }) {
  const { t, loc } = useLanguage();
  const { addCustomer, updateCustomer } = useData();
  const { toast } = useToast();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      customer
        ? {
            name: loc(customer.name),
            email: customer.email ?? '',
            phone: customer.phone ?? '',
            city: loc(customer.city),
            status: customer.status ?? 'active',
          }
        : EMPTY
    );
  }, [open, customer, loc]);

  const setField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = t('common.required');
    if (!values.email.trim()) next.email = t('common.required');
    else if (!EMAIL_RE.test(values.email.trim())) next.email = t('common.invalidEmail');
    if (!values.phone.trim()) next.phone = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const name = values.name.trim();
    const payload = {
      name: b(name, name),
      email: values.email.trim(),
      phone: values.phone.trim(),
      city: b(values.city.trim(), values.city.trim()),
      status: values.status,
    };

    if (customer) {
      updateCustomer(customer.id, payload);
      toast({ title: t('common.updated'), description: t('customers.toastUpdatedDesc', { name }) });
    } else {
      addCustomer(payload);
      toast({ title: t('common.created'), description: t('customers.toastCreatedDesc', { name }) });
    }
    onClose();
  };

  const statusOptions = [
    { value: 'active', label: t('status.active') },
    { value: 'inactive', label: t('status.inactive') },
    { value: 'pending', label: t('status.pending') },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? t('customers.formEditTitle') : t('customers.formAddTitle')}
      description={customer ? t('customers.formEditDesc') : t('customers.formAddDesc')}
      icon={UserPlus}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="customer-form">
            {customer ? t('common.saveChanges') : t('customers.addCustomer')}
          </Button>
        </>
      }
    >
      <form id="customer-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('customers.formName')} htmlFor="customer-name" error={errors.name} required>
          <Input
            id="customer-name"
            value={values.name}
            onChange={setField('name')}
            placeholder={t('customers.namePlaceholder')}
            invalid={Boolean(errors.name)}
            autoComplete="off"
          />
        </Field>

        <Field label={t('common.email')} htmlFor="customer-email" error={errors.email} required>
          <Input
            id="customer-email"
            type="email"
            dir="ltr"
            value={values.email}
            onChange={setField('email')}
            placeholder={t('customers.emailPlaceholder')}
            invalid={Boolean(errors.email)}
            autoComplete="off"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('common.phone')} htmlFor="customer-phone" error={errors.phone} required>
            <Input
              id="customer-phone"
              dir="ltr"
              value={values.phone}
              onChange={setField('phone')}
              placeholder={t('customers.phonePlaceholder')}
              invalid={Boolean(errors.phone)}
              autoComplete="off"
            />
          </Field>

          <Field label={t('customers.city')} htmlFor="customer-city" error={errors.city}>
            <Input
              id="customer-city"
              value={values.city}
              onChange={setField('city')}
              placeholder={t('customers.cityPlaceholder')}
              invalid={Boolean(errors.city)}
              autoComplete="off"
            />
          </Field>
        </div>

        <Field label={t('common.status')} htmlFor="customer-status">
          <Select
            id="customer-status"
            value={values.status}
            onChange={setField('status')}
            options={statusOptions}
          />
        </Field>
      </form>
    </Modal>
  );
}
