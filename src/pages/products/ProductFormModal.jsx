import { useEffect, useState } from 'react';
import { PackagePlus } from 'lucide-react';
import { b } from '../../lib/bilingual';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { Field, Input, Textarea } from '../../components/common/Field';
import { CATEGORY_KEYS } from './ProductThumbnail';

const EMPTY = {
  name: '',
  type: 'product',
  category: 'electronics',
  price: '',
  stock: '',
  status: 'active',
  description: '',
};

export default function ProductFormModal({ open, product, onClose }) {
  const { t, loc } = useLanguage();
  const { addProduct, updateProduct } = useData();
  const { toast } = useToast();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      product
        ? {
            name: loc(product.name),
            type: product.type ?? 'product',
            category: product.category ?? 'electronics',
            price: product.price != null ? String(product.price) : '',
            stock: product.stock != null ? String(product.stock) : '',
            status: product.status ?? 'active',
            description: product.description ? loc(product.description) : '',
          }
        : EMPTY
    );
  }, [open, product, loc]);

  const setField = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({
      ...current,
      [field]: value,
      ...(field === 'type' && value === 'service' ? { stock: '' } : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = t('common.required');
    const price = Number(values.price);
    if (values.price.trim() === '' || Number.isNaN(price) || price <= 0) next.price = t('common.minValue');
    if (values.type === 'product') {
      const stock = Number(values.stock);
      if (values.stock.trim() === '') next.stock = t('common.required');
      else if (Number.isNaN(stock) || stock < 0) next.stock = t('products.stockInvalid');
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const name = values.name.trim();
    const description = values.description.trim();
    const payload = {
      name: b(name, name),
      type: values.type,
      category: values.category,
      price,
      stock: values.type === 'product' ? Number(values.stock) : null,
      status: values.status,
      ...(description ? { description: b(description, description) } : {}),
    };

    if (product) {
      updateProduct(product.id, payload);
      toast({ title: t('common.updated'), description: t('products.toastUpdatedDesc', { name }) });
    } else {
      addProduct(payload);
      toast({ title: t('common.created'), description: t('products.toastCreatedDesc', { name }) });
    }
    onClose();
  };

  const typeOptions = [
    { value: 'product', label: t('products.typeProduct') },
    { value: 'service', label: t('products.typeService') },
  ];
  const categoryOptions = CATEGORY_KEYS.map((key) => ({ value: key, label: t(`categories.${key}`) }));
  const statusOptions = [
    { value: 'active', label: t('status.active') },
    { value: 'draft', label: t('status.draft') },
    { value: 'out_of_stock', label: t('status.out_of_stock') },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? t('products.formEditTitle') : t('products.formAddTitle')}
      description={product ? t('products.formEditDesc') : t('products.formAddDesc')}
      icon={PackagePlus}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="product-form">
            {product ? t('common.saveChanges') : t('products.addProduct')}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('common.name')} htmlFor="product-name" error={errors.name} required>
          <Input
            id="product-name"
            value={values.name}
            onChange={setField('name')}
            placeholder={t('products.namePlaceholder')}
            invalid={Boolean(errors.name)}
            autoComplete="off"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('common.type')} htmlFor="product-type">
            <Select id="product-type" value={values.type} onChange={setField('type')} options={typeOptions} />
          </Field>
          <Field label={t('common.category')} htmlFor="product-category">
            <Select
              id="product-category"
              value={values.category}
              onChange={setField('category')}
              options={categoryOptions}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('common.price')} htmlFor="product-price" error={errors.price} required>
            <Input
              id="product-price"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={values.price}
              onChange={setField('price')}
              placeholder={t('products.pricePlaceholder')}
              invalid={Boolean(errors.price)}
              className="tnum"
            />
          </Field>
          <Field
            label={t('common.stock')}
            htmlFor="product-stock"
            error={errors.stock}
            required={values.type === 'product'}
          >
            <Input
              id="product-stock"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={values.stock}
              onChange={setField('stock')}
              placeholder={t('products.stockPlaceholder')}
              invalid={Boolean(errors.stock)}
              disabled={values.type === 'service'}
              className="tnum"
            />
          </Field>
        </div>

        <Field label={t('common.status')} htmlFor="product-status">
          <Select id="product-status" value={values.status} onChange={setField('status')} options={statusOptions} />
        </Field>

        <Field label={t('common.description')} htmlFor="product-description" hint={t('common.optional')}>
          <Textarea
            id="product-description"
            rows={3}
            value={values.description}
            onChange={setField('description')}
            placeholder={t('products.descriptionPlaceholder')}
          />
        </Field>
      </form>
    </Modal>
  );
}
