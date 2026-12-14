import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';

import { query, PRODUCT_SELECT, toProduct } from '../db.js';
import { requireAdmin } from '../auth.js';

const router = Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = (path.extname(file.originalname) || '.jpg').toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\//.test(file.mimetype)),
});

// Unicode-aware so Persian product and category names get a usable slug.
const slugify = (value) => {
  const slug = String(value)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
  return slug || `item-${Date.now()}`;
};

router.use(requireAdmin);

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'لطفاً یک فایل تصویر انتخاب کنید.' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

router.get('/stats', async (_req, res) => {
  const [{ rows: orderRows }, { rows: productRows }, { rows: customerRows }, { rows: recent }, { rows: top }] =
    await Promise.all([
      query(`select count(*) as orders, coalesce(sum(total),0) as revenue
             from orders where status <> 'cancelled'`),
      query(`select count(*) as total,
                    sum(case when stock = 0 then 1 else 0 end) as out_of_stock,
                    sum(case when stock > 0 and stock < 6 then 1 else 0 end) as low_stock
             from products`),
      query("select count(*) as total from users where role = 'customer'"),
      query('select reference, name, total, status, created_at from orders order by created_at desc limit 6'),
      query(`select p.name, coalesce(sum(i.qty),0) as sold from order_items i
             join products p on p.id = i.product_id group by p.id, p.name order by sold desc limit 5`),
    ]);

  res.json({
    revenue: Number(orderRows[0].revenue),
    orders: Number(orderRows[0].orders),
    products: Number(productRows[0].total),
    outOfStock: Number(productRows[0].out_of_stock || 0),
    lowStock: Number(productRows[0].low_stock || 0),
    customers: Number(customerRows[0].total),
    recentOrders: recent.map((row) => ({
      reference: row.reference,
      name: row.name,
      total: Number(row.total),
      status: row.status,
      createdAt: row.created_at,
    })),
    topProducts: top.map((row) => ({ name: row.name, sold: Number(row.sold) })),
  });
});

router.get('/products', async (_req, res) => {
  const { rows } = await query(`${PRODUCT_SELECT} order by p.created_at desc, p.id desc`);
  res.json({ products: rows.map(toProduct) });
});

function productPayload(body) {
  return {
    name: String(body.name || '').trim(),
    slug: slugify(body.slug || body.name || ''),
    categoryId: body.categoryId ? Number(body.categoryId) : null,
    price: Number(body.price) || 0,
    comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
    shortDescription: String(body.shortDescription || '').trim(),
    description: String(body.description || '').trim(),
    image: String(body.image || '').trim(),
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
    colors: Array.isArray(body.colors) ? body.colors.filter((color) => color && color.name) : [],
    stock: Number(body.stock) || 0,
    badge: body.badge ? String(body.badge) : null,
    isNew: Boolean(body.isNew),
    isBestseller: Boolean(body.isBestseller),
    popularity: Number(body.popularity) || 0,
    dimensions: String(body.dimensions || '').trim(),
    materials: String(body.materials || '').trim(),
    specs: Array.isArray(body.specs) ? body.specs.filter((spec) => spec && spec.label) : [],
  };
}

router.post('/products', async (req, res) => {
  const payload = productPayload(req.body);
  if (!payload.name || payload.price <= 0) {
    return res.status(400).json({ error: 'هر محصول به یک نام و قیمت نیاز دارد.' });
  }
  const inserted = await query(
    `insert into products (slug, name, category_id, price, compare_price, short_description, description,
      image, images, colors, stock, badge, is_new, is_bestseller, popularity, dimensions, materials, specs)
     values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     on duplicate key update id = last_insert_id(id), name = values(name)`,
    [
      payload.slug,
      payload.name,
      payload.categoryId,
      payload.price,
      payload.comparePrice,
      payload.shortDescription,
      payload.description,
      payload.image,
      JSON.stringify(payload.images),
      JSON.stringify(payload.colors),
      payload.stock,
      payload.badge,
      payload.isNew,
      payload.isBestseller,
      payload.popularity,
      payload.dimensions,
      payload.materials,
      JSON.stringify(payload.specs),
    ]
  );
  const { rows: created } = await query(`${PRODUCT_SELECT} where p.id = ?`, [inserted.insertId]);
  res.status(201).json({ product: toProduct(created[0]) });
});

router.patch('/products/:id', async (req, res) => {
  const payload = productPayload(req.body);
  if (!payload.name || payload.price <= 0) {
    return res.status(400).json({ error: 'هر محصول به یک نام و قیمت نیاز دارد.' });
  }
  const updated = await query(
    `update products set slug=?, name=?, category_id=?, price=?, compare_price=?, short_description=?,
      description=?, image=?, images=?, colors=?, stock=?, badge=?, is_new=?,
      is_bestseller=?, popularity=?, dimensions=?, materials=?, specs=?
     where id = ?`,
    [
      payload.slug,
      payload.name,
      payload.categoryId,
      payload.price,
      payload.comparePrice,
      payload.shortDescription,
      payload.description,
      payload.image,
      JSON.stringify(payload.images),
      JSON.stringify(payload.colors),
      payload.stock,
      payload.badge,
      payload.isNew,
      payload.isBestseller,
      payload.popularity,
      payload.dimensions,
      payload.materials,
      JSON.stringify(payload.specs),
      Number(req.params.id),
    ]
  );
  if (!updated.affectedRows) return res.status(404).json({ error: 'محصول پیدا نشد.' });
  const { rows } = await query(`${PRODUCT_SELECT} where p.id = ?`, [Number(req.params.id)]);
  res.json({ product: toProduct(rows[0]) });
});

router.delete('/products/:id', async (req, res) => {
  await query('delete from products where id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/categories', async (_req, res) => {
  const { rows } = await query(
    `select c.*, (select count(*) from products p where p.category_id = c.id) as product_count
     from categories c order by c.sort asc, c.id asc`
  );
  res.json({
    categories: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      subtitle: row.subtitle,
      image: row.image,
      accent: row.accent,
      sort: row.sort,
      productCount: Number(row.product_count),
    })),
  });
});

router.post('/categories', async (req, res) => {
  const { name = '', subtitle = '', image = '', accent = 'lavender', sort = 0 } = req.body || {};
  if (String(name).trim().length < 2) return res.status(400).json({ error: 'لطفاً برای دسته‌بندی نام انتخاب کنید.' });
  const inserted = await query(
    `insert into categories (slug, name, subtitle, image, accent, sort) values (?,?,?,?,?,?)
     on duplicate key update id = last_insert_id(id), name = values(name)`,
    [slugify(name), String(name).trim(), String(subtitle), String(image), String(accent), Number(sort) || 0]
  );
  const { rows } = await query('select * from categories where id = ?', [inserted.insertId]);
  res.status(201).json({ category: rows[0] });
});

router.patch('/categories/:id', async (req, res) => {
  const { name = '', subtitle = '', image = '', accent = 'lavender', sort = 0 } = req.body || {};
  const updated = await query(
    'update categories set name=?, subtitle=?, image=?, accent=?, sort=? where id=?',
    [String(name).trim(), String(subtitle), String(image), String(accent), Number(sort) || 0, Number(req.params.id)]
  );
  if (!updated.affectedRows) return res.status(404).json({ error: 'دسته‌بندی پیدا نشد.' });
  const { rows } = await query('select * from categories where id = ?', [Number(req.params.id)]);
  res.json({ category: rows[0] });
});

router.delete('/categories/:id', async (req, res) => {
  await query('delete from categories where id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/orders', async (_req, res) => {
  const { rows } = await query(
    `select o.*, (select count(*) from order_items i where i.order_id = o.id) as item_count
     from orders o order by o.created_at desc`
  );
  res.json({
    orders: rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      name: row.name,
      email: row.email,
      city: row.city,
      status: row.status,
      total: Number(row.total),
      itemCount: Number(row.item_count),
      paymentMethod: row.payment_method,
      deliveryMethod: row.delivery_method,
      createdAt: row.created_at,
    })),
  });
});

router.patch('/orders/:id', async (req, res) => {
  const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const status = String(req.body.status || '');
  if (!allowed.includes(status)) return res.status(400).json({ error: 'وضعیت سفارش نامعتبر است.' });
  await query('update orders set status = ? where id = ?', [status, Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/discounts', async (_req, res) => {
  const { rows } = await query('select * from discount_codes order by created_at desc');
  res.json({
    discounts: rows.map((row) => ({
      id: row.id,
      code: row.code,
      percent: row.percent,
      description: row.description,
      active: Boolean(row.active),
      createdAt: row.created_at,
    })),
  });
});

router.post('/discounts', async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const percent = Number(req.body.percent);
  if (!code || percent < 1 || percent > 90) {
    return res.status(400).json({ error: 'یک کد و درصدی بین ۱ تا ۹۰ وارد کنید.' });
  }
  const inserted = await query(
    `insert into discount_codes (code, percent, description, active) values (?,?,?,?)
     on duplicate key update id = last_insert_id(id), percent = values(percent),
       description = values(description), active = values(active)`,
    [code, Math.round(percent), String(req.body.description || ''), req.body.active !== false]
  );
  const { rows } = await query('select * from discount_codes where id = ?', [inserted.insertId]);
  res.status(201).json({
    discount: { ...rows[0], active: Boolean(rows[0].active) },
  });
});

router.patch('/discounts/:id', async (req, res) => {
  await query('update discount_codes set active = ? where id = ?', [
    Boolean(req.body.active),
    Number(req.params.id),
  ]);
  res.json({ ok: true });
});

router.delete('/discounts/:id', async (req, res) => {
  await query('delete from discount_codes where id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/customers', async (_req, res) => {
  const { rows } = await query(
    `select u.id, u.name, u.email, u.phone, u.created_at,
       (select count(*) from orders o where o.user_id = u.id) as order_count,
       (select coalesce(sum(total),0) from orders o where o.user_id = u.id) as spent
     from users u where u.role = 'customer' order by u.created_at desc`
  );
  res.json({
    customers: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      createdAt: row.created_at,
      orderCount: Number(row.order_count),
      spent: Number(row.spent),
    })),
  });
});

router.get('/posts', async (_req, res) => {
  const { rows } = await query('select * from posts order by published_at desc');
  res.json({ posts: rows });
});

router.post('/posts', async (req, res) => {
  const title = String(req.body.title || '').trim();
  if (title.length < 4) return res.status(400).json({ error: 'لطفاً برای مقاله یک عنوان انتخاب کنید.' });
  const slug = slugify(req.body.slug || title);
  const inserted = await query(
    `insert into posts (slug, title, category, excerpt, body, image, author, published_at)
     values (?,?,?,?,?,?,?, coalesce(?, now()))
     on duplicate key update id = last_insert_id(id), title = values(title), category = values(category),
       excerpt = values(excerpt), body = values(body), image = values(image)`,
    [
      slug,
      title,
      String(req.body.category || 'مجله'),
      String(req.body.excerpt || ''),
      String(req.body.body || ''),
      String(req.body.image || ''),
      String(req.body.author || 'AURA Studio'),
      req.body.publishedAt || null,
    ]
  );
  const { rows } = await query('select * from posts where id = ?', [inserted.insertId]);
  res.status(201).json({ post: rows[0] });
});

router.delete('/posts/:id', async (req, res) => {
  await query('delete from posts where id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

export default router;
