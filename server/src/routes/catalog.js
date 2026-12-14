import { Router } from 'express';
import { query, PRODUCT_SELECT, toProduct } from '../db.js';

const router = Router();

const SORTS = {
  newest: 'p.created_at desc, p.id desc',
  'price-asc': 'p.price asc',
  'price-desc': 'p.price desc',
  popular: 'p.popularity desc',
};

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
      productCount: Number(row.product_count),
    })),
  });
});

router.get('/products', async (req, res) => {
  const { category, q, sort, color, availability, minPrice, maxPrice, collection } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 9));

  const where = [];
  const params = [];

  if (category && category !== 'all') {
    params.push(category);
    where.push('c.slug = ?');
  }
  if (q) {
    params.push(`%${String(q).trim().toLowerCase()}%`);
    where.push('(lower(p.name) like ? or lower(p.short_description) like ?)');
    params.push(`%${String(q).trim().toLowerCase()}%`);
  }
  if (color) {
    params.push(String(color));
    where.push("json_search(p.colors, 'one', ?) is not null");
  }
  if (availability === 'in-stock') where.push('p.stock > 0');
  if (availability === 'out-of-stock') where.push('p.stock = 0');
  if (minPrice) {
    params.push(Number(minPrice));
    where.push('p.price >= ?');
  }
  if (maxPrice) {
    params.push(Number(maxPrice));
    where.push('p.price <= ?');
  }
  if (collection === 'bestsellers') where.push('p.is_bestseller = 1');
  if (collection === 'new') where.push('p.is_new = 1');

  const whereSql = where.length ? ` where ${where.join(' and ')}` : '';
  const orderSql = ` order by ${SORTS[sort] || SORTS.popular}`;

  const countResult = await query(
    `select count(*) as total from products p left join categories c on c.id = p.category_id${whereSql}`,
    params
  );

  const { rows } = await query(
    `${PRODUCT_SELECT}${whereSql}${orderSql} limit ? offset ?`,
    [...params, limit, (page - 1) * limit]
  );

  const total = Number(countResult.rows[0].total);
  res.json({
    products: rows.map(toProduct),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

router.get('/products/facets', async (_req, res) => {
  // MySQL/MariaDB cannot unnest a JSON array in a portable way, so the colour
  // facets are collected in JavaScript from the (small) product set.
  const { rows: colorRows } = await query('select colors from products');
  const seen = new Map();
  for (const row of colorRows) {
    const colors = typeof row.colors === 'string' ? JSON.parse(row.colors || '[]') : row.colors;
    if (!Array.isArray(colors)) continue;
    for (const color of colors) {
      if (color && color.name && !seen.has(color.name)) seen.set(color.name, color.hex || null);
    }
  }
  const colors = [...seen.entries()]
    .map(([name, hex]) => ({ name, hex }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const { rows: priceRows } = await query('select min(price) as min, max(price) as max from products');
  res.json({
    colors,
    price: {
      min: Math.floor(Number(priceRows[0].min) || 0),
      max: Math.ceil(Number(priceRows[0].max) || 1000),
    },
  });
});

router.get('/products/:slug', async (req, res) => {
  const { rows } = await query(`${PRODUCT_SELECT} where p.slug = ?`, [req.params.slug]);
  if (!rows[0]) return res.status(404).json({ error: 'محصول پیدا نشد.' });
  const product = toProduct(rows[0]);

  const { rows: reviewRows } = await query(
    'select id, author, rating, body, created_at from reviews where product_id = ? order by created_at desc',
    [product.id]
  );

  const { rows: relatedRows } = await query(
    `${PRODUCT_SELECT} where p.category_id = (select category_id from products where id = ?) and p.id <> ?
     order by p.popularity desc limit 4`,
    [product.id, product.id]
  );

  res.json({
    product,
    reviews: reviewRows.map((row) => ({
      id: row.id,
      author: row.author,
      rating: row.rating,
      body: row.body,
      createdAt: row.created_at,
    })),
    related: relatedRows.map(toProduct),
  });
});

router.post('/products/:slug/reviews', async (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'برای ثبت نظر ابتدا وارد حساب خود شوید.' });
  const rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
  const body = String(req.body.body || '').trim();
  if (body.length < 4) return res.status(400).json({ error: 'لطفاً چند کلمه درباره این محصول بنویسید.' });

  const { rows } = await query('select id from products where slug = ?', [req.params.slug]);
  if (!rows[0]) return res.status(404).json({ error: 'محصول پیدا نشد.' });

  await query('insert into reviews (product_id, user_id, author, rating, body) values (?,?,?,?,?)', [
    rows[0].id,
    req.user.id,
    req.user.name,
    rating,
    body,
  ]);
  res.status(201).json({ ok: true });
});

router.get('/posts', async (_req, res) => {
  const { rows } = await query('select * from posts order by published_at desc');
  res.json({
    posts: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      image: row.image,
      author: row.author,
      publishedAt: row.published_at,
    })),
  });
});

router.get('/posts/:slug', async (req, res) => {
  const { rows } = await query('select * from posts where slug = ?', [req.params.slug]);
  if (!rows[0]) return res.status(404).json({ error: 'مقاله پیدا نشد.' });
  const row = rows[0];
  const { rows: more } = await query(
    'select slug, title, category, image, excerpt, published_at from posts where slug <> ? order by published_at desc limit 3',
    [req.params.slug]
  );
  res.json({
    post: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      body: row.body,
      image: row.image,
      author: row.author,
      publishedAt: row.published_at,
    },
    more: more.map((item) => ({
      slug: item.slug,
      title: item.title,
      category: item.category,
      image: item.image,
      excerpt: item.excerpt,
      publishedAt: item.published_at,
    })),
  });
});

export default router;
