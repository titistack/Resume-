import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';

import { query, PRODUCT_SELECT, toProduct } from '../db.js';
import { requireAdmin } from '../auth.js';

const router = Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || '/app/uploads';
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

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 70);

router.use(requireAdmin);

router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose an image file.' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

router.get('/stats', async (_req, res) => {
  const [{ rows: orderRows }, { rows: productRows }, { rows: customerRows }, { rows: recent }, { rows: top }] =
    await Promise.all([
      query(`select count(*)::int as orders, coalesce(sum(total),0)::float as revenue
             from orders where status <> 'cancelled'`),
      query(`select count(*)::int as total, count(*) filter (where stock = 0)::int as out_of_stock,
                    count(*) filter (where stock > 0 and stock < 6)::int as low_stock from products`),
      query(`select count(*)::int as total from users where role = 'customer'`),
      query(`select reference, name, total, status, created_at from orders order by created_at desc limit 6`),
      query(`select p.name, coalesce(sum(i.qty),0)::int as sold from order_items i
             join products p on p.id = i.product_id group by p.name order by sold desc limit 5`),
    ]);

  res.json({
    revenue: orderRows[0].revenue,
    orders: orderRows[0].orders,
    products: productRows[0].total,
    outOfStock: productRows[0].out_of_stock,
    lowStock: productRows[0].low_stock,
    customers: customerRows[0].total,
    recentOrders: recent.map((row) => ({
      reference: row.reference,
      name: row.name,
      total: Number(row.total),
      status: row.status,
      createdAt: row.created_at,
    })),
    topProducts: top,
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
    return res.status(400).json({ error: 'A product needs a name and a price.' });
  }
  const { rows } = await query(
    `insert into products (slug, name, category_id, price, compare_price, short_description, description,
      image, images, colors, stock, badge, is_new, is_bestseller, popularity, dimensions, materials, specs)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18::jsonb)
     on conflict (slug) do update set name = excluded.name returning id`,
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
  const { rows: created } = await query(`${PRODUCT_SELECT} where p.id = $1`, [rows[0].id]);
  res.status(201).json({ product: toProduct(created[0]) });
});

router.patch('/products/:id', async (req, res) => {
  const payload = productPayload(req.body);
  if (!payload.name || payload.price <= 0) {
    return res.status(400).json({ error: 'A product needs a name and a price.' });
  }
  const { rows } = await query(
    `update products set slug=$1, name=$2, category_id=$3, price=$4, compare_price=$5, short_description=$6,
      description=$7, image=$8, images=$9::jsonb, colors=$10::jsonb, stock=$11, badge=$12, is_new=$13,
      is_bestseller=$14, popularity=$15, dimensions=$16, materials=$17, specs=$18::jsonb
     where id = $19 returning id`,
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
  if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
  const { rows: updated } = await query(`${PRODUCT_SELECT} where p.id = $1`, [rows[0].id]);
  res.json({ product: toProduct(updated[0]) });
});

router.delete('/products/:id', async (req, res) => {
  await query('delete from products where id = $1', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/categories', async (_req, res) => {
  const { rows } = await query(
    `select c.*, (select count(*)::int from products p where p.category_id = c.id) as product_count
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
      productCount: row.product_count,
    })),
  });
});

router.post('/categories', async (req, res) => {
  const { name = '', subtitle = '', image = '', accent = 'lavender', sort = 0 } = req.body || {};
  if (String(name).trim().length < 2) return res.status(400).json({ error: 'Please name the category.' });
  const { rows } = await query(
    `insert into categories (slug, name, subtitle, image, accent, sort) values ($1,$2,$3,$4,$5,$6)
     on conflict (slug) do update set name = excluded.name returning *`,
    [slugify(name), String(name).trim(), String(subtitle), String(image), String(accent), Number(sort) || 0]
  );
  res.status(201).json({ category: rows[0] });
});

router.patch('/categories/:id', async (req, res) => {
  const { name = '', subtitle = '', image = '', accent = 'lavender', sort = 0 } = req.body || {};
  const { rows } = await query(
    `update categories set name=$1, subtitle=$2, image=$3, accent=$4, sort=$5 where id=$6 returning *`,
    [String(name).trim(), String(subtitle), String(image), String(accent), Number(sort) || 0, Number(req.params.id)]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Category not found' });
  res.json({ category: rows[0] });
});

router.delete('/categories/:id', async (req, res) => {
  await query('delete from categories where id = $1', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/orders', async (_req, res) => {
  const { rows } = await query(
    `select o.*, (select count(*)::int from order_items i where i.order_id = o.id) as item_count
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
      itemCount: row.item_count,
      paymentMethod: row.payment_method,
      deliveryMethod: row.delivery_method,
      createdAt: row.created_at,
    })),
  });
});

router.patch('/orders/:id', async (req, res) => {
  const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const status = String(req.body.status || '');
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Unknown order status.' });
  await query('update orders set status = $1 where id = $2', [status, Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/discounts', async (_req, res) => {
  const { rows } = await query('select * from discount_codes order by created_at desc');
  res.json({ discounts: rows });
});

router.post('/discounts', async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const percent = Number(req.body.percent);
  if (!code || percent < 1 || percent > 90) {
    return res.status(400).json({ error: 'Provide a code and a percentage between 1 and 90.' });
  }
  const { rows } = await query(
    `insert into discount_codes (code, percent, description, active) values ($1,$2,$3,$4)
     on conflict (code) do update set percent = excluded.percent, description = excluded.description,
       active = excluded.active returning *`,
    [code, Math.round(percent), String(req.body.description || ''), req.body.active !== false]
  );
  res.status(201).json({ discount: rows[0] });
});

router.patch('/discounts/:id', async (req, res) => {
  await query('update discount_codes set active = $1 where id = $2', [
    Boolean(req.body.active),
    Number(req.params.id),
  ]);
  res.json({ ok: true });
});

router.delete('/discounts/:id', async (req, res) => {
  await query('delete from discount_codes where id = $1', [Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/customers', async (_req, res) => {
  const { rows } = await query(
    `select u.id, u.name, u.email, u.phone, u.created_at,
       (select count(*)::int from orders o where o.user_id = u.id) as order_count,
       (select coalesce(sum(total),0)::float from orders o where o.user_id = u.id) as spent
     from users u where u.role = 'customer' order by u.created_at desc`
  );
  res.json({ customers: rows });
});

router.get('/posts', async (_req, res) => {
  const { rows } = await query('select * from posts order by published_at desc');
  res.json({ posts: rows });
});

router.post('/posts', async (req, res) => {
  const title = String(req.body.title || '').trim();
  if (title.length < 4) return res.status(400).json({ error: 'Please give the article a title.' });
  const slug = slugify(req.body.slug || title);
  const { rows } = await query(
    `insert into posts (slug, title, category, excerpt, body, image, author, published_at)
     values ($1,$2,$3,$4,$5,$6,$7, coalesce($8::timestamptz, now()))
     on conflict (slug) do update set title = excluded.title, category = excluded.category,
       excerpt = excluded.excerpt, body = excluded.body, image = excluded.image returning *`,
    [
      slug,
      title,
      String(req.body.category || 'Journal'),
      String(req.body.excerpt || ''),
      String(req.body.body || ''),
      String(req.body.image || ''),
      String(req.body.author || 'AURA Studio'),
      req.body.publishedAt || null,
    ]
  );
  res.status(201).json({ post: rows[0] });
});

router.delete('/posts/:id', async (req, res) => {
  await query('delete from posts where id = $1', [Number(req.params.id)]);
  res.json({ ok: true });
});

export default router;
