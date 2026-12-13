import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

export const SHIPPING_FLAT = 24;
export const FREE_SHIPPING_FROM = 600;

function cartTotals(subtotal) {
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
  return { subtotal, shipping, total: subtotal + shipping };
}

async function loadCart(owner) {
  const { rows } = await query(
    `select ci.id, ci.qty, ci.color, p.id as product_id, p.slug, p.name, p.image, p.price, p.stock
     from cart_items ci join products p on p.id = ci.product_id
     where ci.owner = $1 order by ci.created_at asc, ci.id asc`,
    [owner]
  );
  const items = rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    slug: row.slug,
    name: row.name,
    image: row.image,
    price: Number(row.price),
    color: row.color || null,
    qty: row.qty,
    stock: row.stock,
  }));
  const subtotal = Number(items.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2));
  return {
    items,
    ...cartTotals(subtotal),
    count: items.reduce((sum, item) => sum + item.qty, 0),
    freeShippingFrom: FREE_SHIPPING_FROM,
  };
}

router.get('/cart', async (req, res) => {
  res.json(await loadCart(req.owner));
});

router.post('/cart', async (req, res) => {
  const productId = Number(req.body.productId);
  const qty = Math.min(99, Math.max(1, Number(req.body.qty) || 1));
  const color = String(req.body.color || '');

  const { rows } = await query('select id, stock from products where id = $1', [productId]);
  if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
  if (rows[0].stock < 1) return res.status(400).json({ error: 'This piece is currently out of stock.' });

  await query(
    `insert into cart_items (owner, product_id, color, qty) values ($1,$2,$3,$4)
     on conflict (owner, product_id, color) do update set qty = least(cart_items.qty + excluded.qty, 99)`,
    [req.owner, productId, color, qty]
  );
  res.status(201).json(await loadCart(req.owner));
});

router.patch('/cart/:id', async (req, res) => {
  const qty = Number(req.body.qty);
  if (!Number.isFinite(qty) || qty < 1) {
    await query('delete from cart_items where id = $1 and owner = $2', [Number(req.params.id), req.owner]);
    return res.json(await loadCart(req.owner));
  }
  await query('update cart_items set qty = $1 where id = $2 and owner = $3', [
    Math.min(99, Math.round(qty)),
    Number(req.params.id),
    req.owner,
  ]);
  res.json(await loadCart(req.owner));
});

router.delete('/cart/:id', async (req, res) => {
  await query('delete from cart_items where id = $1 and owner = $2', [Number(req.params.id), req.owner]);
  res.json(await loadCart(req.owner));
});

router.delete('/cart', async (req, res) => {
  await query('delete from cart_items where owner = $1', [req.owner]);
  res.json(await loadCart(req.owner));
});

router.get('/wishlist', async (req, res) => {
  const { rows } = await query(
    `select p.id, p.slug, p.name, p.image, p.price, p.compare_price, p.stock, p.short_description, p.badge, w.created_at
     from wishlist w join products p on p.id = w.product_id
     where w.owner = $1 order by w.created_at desc`,
    [req.owner]
  );
  res.json({
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      image: row.image,
      price: Number(row.price),
      comparePrice: row.compare_price === null ? null : Number(row.compare_price),
      stock: row.stock,
      shortDescription: row.short_description,
      badge: row.badge,
    })),
  });
});

router.post('/wishlist', async (req, res) => {
  const productId = Number(req.body.productId);
  const { rows } = await query('select id from products where id = $1', [productId]);
  if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
  await query('insert into wishlist (owner, product_id) values ($1,$2) on conflict do nothing', [
    req.owner,
    productId,
  ]);
  res.status(201).json({ ok: true });
});

router.delete('/wishlist/:productId', async (req, res) => {
  await query('delete from wishlist where owner = $1 and product_id = $2', [
    req.owner,
    Number(req.params.productId),
  ]);
  res.json({ ok: true });
});

router.post('/wishlist/:productId/move-to-cart', async (req, res) => {
  const productId = Number(req.params.productId);
  const { rows } = await query('select id, stock from products where id = $1', [productId]);
  if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
  if (rows[0].stock < 1) return res.status(400).json({ error: 'This piece is currently out of stock.' });

  await query(
    `insert into cart_items (owner, product_id, color, qty) values ($1,$2,'',1)
     on conflict (owner, product_id, color) do update set qty = least(cart_items.qty + 1, 99)`,
    [req.owner, productId]
  );
  await query('delete from wishlist where owner = $1 and product_id = $2', [req.owner, productId]);
  res.json({ cart: await loadCart(req.owner) });
});

export default router;
