import { useEffect, useState } from 'react';
import { Check, UserPlus } from 'lucide-react';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { Field, Input, Textarea } from '../../components/common/Field';
import { useLanguage } from '../../contexts/LanguageContext';
import { b } from '../../lib/bilingual';

const ROLES = [
  'product_designer',
  'frontend_developer',
  'backend_developer',
  'marketing_lead',
  'account_manager',
  'support_specialist',
  'data_analyst',
  'finance_manager',
];

const DEPARTMENTS = ['design', 'engineering', 'marketing', 'sales', 'support', 'operations', 'finance', 'product'];

const STATUSES = ['active', 'on_leave', 'inactive'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_VALUES = {
  name: '',
  email: '',
  phone: '',
  role: '',
  department: '',
  status: 'active',
  bio: '',
};

export default function MemberFormModal({ open, member, onClose, onSubmit }) {
  const { t, loc } = useLanguage();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      member
        ? {
            name: loc(member.name) ?? '',
            email: member.email ?? '',
            phone: member.phone ?? '',
            role: member.role ?? '',
            department: member.department ?? '',
            status: member.status ?? 'active',
            bio: member.bio ? loc(member.bio) : '',
          }
        : EMPTY_VALUES
    );
  }, [open, member, loc]);

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = () => {
    const next = {};
    if (!values.name.trim()) next.name = t('common.required');
    if (!values.email.trim()) next.email = t('common.required');
    else if (!EMAIL_RE.test(values.email.trim())) next.email = t('common.invalidEmail');
    if (!values.role) next.role = t('common.required');
    if (!values.department) next.department = t('common.required');
    setErrors(next);
    if (Object.keys(next).length) return;

    const name = values.name.trim();
    const bio = values.bio.trim();
    onSubmit({
      name: b(name, name),
      email: values.email.trim(),
      phone: values.phone.trim(),
      role: values.role,
      department: values.department,
      status: values.status,
      ...(bio ? { bio: b(bio, bio) } : {}),
    });
  };

  const roleOptions = ROLES.map((role) => ({ value: role, label: t('roles.' + role) }));
  const departmentOptions = DEPARTMENTS.map((department) => ({ value: department, label: t('departments.' + department) }));
  const statusOptions = STATUSES.map((status) => ({ value: status, label: t('status.' + status) }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? t('team.editMemberTitle') : t('team.addMemberTitle')}
      description={
        member ? t('team.editMemberDesc', { name: loc(member.name) }) : t('team.addMemberDesc')
      }
      icon={UserPlus}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button icon={member ? Check : UserPlus} onClick={submit}>
            {member ? t('common.saveChanges') : t('team.addMember')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('common.name')} required htmlFor="member-name" error={errors.name}>
            <Input
              id="member-name"
              value={values.name}
              onChange={setField('name')}
              invalid={Boolean(errors.name)}
              placeholder={t('team.namePlaceholder')}
            />
          </Field>
          <Field label={t('common.email')} required htmlFor="member-email" error={errors.email}>
            <Input
              id="member-email"
              type="email"
              dir="ltr"
              value={values.email}
              onChange={setField('email')}
              invalid={Boolean(errors.email)}
              placeholder={t('team.emailPlaceholder')}
            />
          </Field>
          <Field label={t('common.phone')} htmlFor="member-phone">
            <Input
              id="member-phone"
              dir="ltr"
              value={values.phone}
              onChange={setField('phone')}
              placeholder={t('team.phonePlaceholder')}
            />
          </Field>
          <Field label={t('common.role')} required htmlFor="member-role" error={errors.role}>
            <Select
              id="member-role"
              value={values.role}
              onChange={setField('role')}
              options={roleOptions}
              aria-label={t('common.role')}
            />
          </Field>
          <Field label={t('common.department')} required htmlFor="member-department" error={errors.department}>
            <Select
              id="member-department"
              value={values.department}
              onChange={setField('department')}
              options={departmentOptions}
              aria-label={t('common.department')}
            />
          </Field>
          <Field label={t('common.status')} htmlFor="member-status">
            <Select
              id="member-status"
              value={values.status}
              onChange={setField('status')}
              options={statusOptions}
              aria-label={t('common.status')}
            />
          </Field>
        </div>
        <Field
          label={`${t('team.bio')} · ${t('common.optional')}`}
          htmlFor="member-bio"
        >
          <Textarea
            id="member-bio"
            rows={3}
            value={values.bio}
            onChange={setField('bio')}
            placeholder={t('team.bioPlaceholder')}
          />
        </Field>
      </div>
    </Modal>
  );
}
