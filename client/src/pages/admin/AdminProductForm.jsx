import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Icon } from '../../components/icons.jsx';

const EMPTY = {
  name: '',
  slug: '',
  categoryId: '',
  price: '',
  comparePrice: '',
  shortDescription: '',
  description: '',
  image: '',
  images: [],
  colors: [],
  stock: 0,
  badge: '',
  isNew: false,
  isBestseller: false,
  popularity: 0,
  dimensions: '',
  materials: '',
  specs: [],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState('');

  useDocumentTitle(id ? 'ویرایش محصول · مدیریت' : 'محصول جدید · مدیریت');

  useEffect(() => {
    api('/admin/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    api('/admin/products')
      .then((data) => {
        const product = data.products.find((item) => String(item.id) === String(id));
        if (!product) {
          toast('محصول پیدا نشد');
          navigate('/admin/products');
          return;
        }
        setForm({
          name: product.name,
          slug: product.slug,
          categoryId: '',
          price: product.price,
          comparePrice: product.comparePrice || '',
          shortDescription: product.shortDescription || '',
          description: product.description || '',
          image: product.image || '',
          images: product.images || [],
          colors: product.colors || [],
          stock: product.stock,
          badge: product.badge || '',
          isNew: product.isNew,
          isBestseller: product.isBestseller,
          popularity: product.popularity || 0,
          dimensions: product.dimensions || '',
          materials: product.materials || '',
          specs: product.specs || [],
        });
        setPendingCategory(product.category || '');
        setLoading(false);
      })
      .catch((error) => {
        toast(error.message);
        setLoading(false);
      });
  }, [id, navigate, toast]);

  const [pendingCategory, setPendingCategory] = useState('');

  useEffect(() => {
    if (!pendingCategory || categories.length === 0) return;
    const match = categories.find((item) => item.slug === pendingCategory);
    if (match) setForm((current) => ({ ...current, categoryId: match.id }));
  }, [pendingCategory, categories]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const upload = async (file, target) => {
    if (!file) return;
    setUploading(target);
    try {
      const body = new FormData();
      body.append('image', file);
      const data = await api('/admin/upload', { method: 'POST', body });
      if (target === 'main') update('image', data.url);
      else update('images', [...form.images, data.url]);
      toast('تصویر بارگذاری شد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setUploading('');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const images = [form.image, ...form.images.filter(Boolean).filter((url) => url !== form.image)];
    const payload = {
      ...form,
      price: Number(form.price),
      comparePrice: form.comparePrice ? Number(form.comparePrice) : null,
      stock: Number(form.stock),
      popularity: Number(form.popularity),
      categoryId: form.categoryId || null,
      images,
      colors: form.colors.filter((color) => color.name),
      specs: form.specs.filter((spec) => spec.label),
    };
    try {
      if (id) await api(`/admin/products/${id}`, { method: 'PATCH', body: payload });
      else await api('/admin/products', { method: 'POST', body: payload });
      toast('محصول ذخیره شد', 'success');
      navigate('/admin/products');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="skeleton" style={{ height: 320 }} />;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{id ? 'ویرایش محصول' : 'محصول جدید'}</h1>
          <p>هر آنچه در صفحه محصول نمایش داده می‌شود، اینجا تنظیم می‌شود.</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/admin/products')}>
          بازگشت به محصولات
        </button>
      </div>

      <form className="admin-form" onSubmit={submit}>
        <div className="admin-form__section">
          <h4>اطلاعات پایه</h4>
          <div className="admin-form__grid">
            <div className="field">
              <label htmlFor="name">نام</label>
              <input id="name" className="input" value={form.name} onChange={(event) => update('name', event.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="slug">نشانی (slug)</label>
              <input id="slug" className="input" value={form.slug} onChange={(event) => update('slug', event.target.value)} placeholder="خودکار از روی نام" />
            </div>
            <div className="field">
              <label htmlFor="category">دسته‌بندی</label>
              <select id="category" className="input" value={form.categoryId} onChange={(event) => update('categoryId', event.target.value)}>
                <option value="">بدون دسته‌بندی</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="badge">برچسب</label>
              <input id="badge" className="input" value={form.badge} onChange={(event) => update('badge', event.target.value)} placeholder="پرفروش / جدید" />
            </div>
            <div className="field">
              <label htmlFor="price">قیمت (USD)</label>
              <input id="price" type="number" min="1" step="1" className="input" value={form.price} onChange={(event) => update('price', event.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="compare">قیمت پیش از تخفیف</label>
              <input id="compare" type="number" min="0" step="1" className="input" value={form.comparePrice} onChange={(event) => update('comparePrice', event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="stock">موجودی</label>
              <input id="stock" type="number" min="0" className="input" value={form.stock} onChange={(event) => update('stock', event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="popularity">وزن محبوبیت</label>
              <input id="popularity" type="number" min="0" className="input" value={form.popularity} onChange={(event) => update('popularity', event.target.value)} />
            </div>
            <div className="field full row-gap" style={{ gap: 24, alignItems: 'center', paddingTop: 6 }}>
              <label className="switch-row">
                <input type="checkbox" checked={form.isNew} onChange={(event) => update('isNew', event.target.checked)} /> محصول جدید
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={form.isBestseller} onChange={(event) => update('isBestseller', event.target.checked)} /> پرفروش
              </label>
            </div>
          </div>
        </div>

        <div className="admin-form__section">
          <h4>محتوا</h4>
          <div className="stack-16">
            <div className="field">
              <label htmlFor="short">توضیح کوتاه</label>
              <input id="short" className="input" value={form.shortDescription} onChange={(event) => update('shortDescription', event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="description">توضیحات</label>
              <textarea id="description" className="input" value={form.description} onChange={(event) => update('description', event.target.value)} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dimensions">ابعاد</label>
                <input id="dimensions" className="input" value={form.dimensions} onChange={(event) => update('dimensions', event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="materials">متریال</label>
                <input id="materials" className="input" value={form.materials} onChange={(event) => update('materials', event.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="admin-form__section">
          <h4>تصاویر</h4>
          <div className="upload-field">
            <div className="upload-preview">{form.image && <img src={form.image} alt="" />}</div>
            <div className="stack-8">
              <label className="btn btn--ghost btn--sm" style={{ cursor: 'pointer' }}>
                {uploading === 'main' ? 'در حال بارگذاری…' : 'بارگذاری تصویر اصلی'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => upload(event.target.files?.[0], 'main')}
                />
              </label>
              <input
                className="input"
                style={{ minHeight: 40, width: 320 }}
                value={form.image}
                onChange={(event) => update('image', event.target.value)}
                placeholder="/images/products/… یا https://…"
              />
            </div>
          </div>

          <div className="stack-8">
            <span className="small muted">گالری تصاویر</span>
            {form.images.map((url, index) => (
              <div className="repeat-row" key={`${url}-${index}`} style={{ gridTemplateColumns: '1fr auto' }}>
                <input
                  className="input"
                  value={url}
                  onChange={(event) =>
                    update(
                      'images',
                      form.images.map((item, itemIndex) => (itemIndex === index ? event.target.value : item))
                    )
                  }
                />
                <button
                  type="button"
                  className="mini-btn mini-btn--danger"
                  onClick={() => update('images', form.images.filter((_, itemIndex) => itemIndex !== index))}
                >
                  حذف
                </button>
              </div>
            ))}
            <div className="row-gap">
              <button type="button" className="mini-btn" onClick={() => update('images', [...form.images, ''])}>
                <Icon.Plus /> افزودن نشانی تصویر
              </button>
              <label className="mini-btn" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                {uploading === 'gallery' ? 'در حال بارگذاری…' : 'بارگذاری تصویر گالری'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => upload(event.target.files?.[0], 'gallery')}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="admin-form__section">
          <h4>رنگ‌ها</h4>
          {form.colors.map((color, index) => (
            <div className="repeat-row repeat-row--color" key={index}>
              <input
                className="input"
                placeholder="نام رنگ"
                value={color.name}
                onChange={(event) =>
                  update('colors', form.colors.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item)))
                }
              />
              <input
                type="color"
                className="input"
                style={{ padding: 4 }}
                value={color.hex}
                onChange={(event) =>
                  update('colors', form.colors.map((item, itemIndex) => (itemIndex === index ? { ...item, hex: event.target.value } : item)))
                }
              />
              <button
                type="button"
                className="mini-btn mini-btn--danger"
                onClick={() => update('colors', form.colors.filter((_, itemIndex) => itemIndex !== index))}
              >
                حذف
              </button>
            </div>
          ))}
          <button type="button" className="mini-btn" onClick={() => update('colors', [...form.colors, { name: '', hex: '#E8E4F2' }])}>
            <Icon.Plus /> افزودن رنگ
          </button>
        </div>

        <div className="admin-form__section">
          <h4>مشخصات</h4>
          {form.specs.map((spec, index) => (
            <div className="repeat-row" key={index}>
              <input
                className="input"
                placeholder="برچسب"
                value={spec.label}
                onChange={(event) =>
                  update('specs', form.specs.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)))
                }
              />
              <input
                className="input"
                placeholder="مقدار"
                value={spec.value}
                onChange={(event) =>
                  update('specs', form.specs.map((item, itemIndex) => (itemIndex === index ? { ...item, value: event.target.value } : item)))
                }
              />
              <button
                type="button"
                className="mini-btn mini-btn--danger"
                onClick={() => update('specs', form.specs.filter((_, itemIndex) => itemIndex !== index))}
              >
                حذف
              </button>
            </div>
          ))}
          <button type="button" className="mini-btn" onClick={() => update('specs', [...form.specs, { label: '', value: '' }])}>
            <Icon.Plus /> افزودن مشخصه
          </button>
        </div>

        <div className="row-gap">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? <span className="spinner" /> : 'ذخیره محصول'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/admin/products')}>
            انصراف
          </button>
        </div>
      </form>
    </>
  );
}
