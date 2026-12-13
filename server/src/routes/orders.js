import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

const DELIVERY = {
  standard: { label: 'Standard delivery', price: 24, days: '5–7 working days' },
  express: { label: 'Express delivery', price: 39, days: '2–3 working days' },
  studio: { label: 'Studio white-glove', price: 79, days: 'Scheduled with our team' },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function cartFor(owner) {
  const { rows } = await query(
    `select ci.id, ci.qty, ci.color, p.id as product_id, p.name, p.image, p.price, p.stock
     from cart_items ci join products p on p.id = ci.product_id
     where ci.owner = $1 order by ci.id asc`,
    [owner]
  );
  return rows;
}

async function findCode(code) {
  if (!code) return null;
  const { rows } = await query('select * from discount_codes where upper(code) = upper($1) and active = true', [
    String(code).trim(),
  ]);
  return rows[0] || null;
}

router.post('/discounts/validate', async (req, res) => {
  const code = await findCode(req.body.code);
  if (!code) return res.status(404).json({ error: 'That code is not valid or has expired.' });
  res.json({ code: code.code, percent: code.percent, description: code.description });
});

router.post('/checkout', async (req, res) => {
  const {
    email,
    name,
    phone,
    address,
    city,
    postal,
    deliveryMethod = 'standard',
    paymentMethod = 'invoice',
    discountCode,
    note,
  } = req.body || {};

  const errors = {};
  if (!name || String(name).trim().length < 2) errors.name = 'Please enter your full name.';
  if (!EMAIL.test(String(email || ''))) errors.email = 'Please enter a valid email address.';
  if (!phone || String(phone).replace(/\D/g, '').length < 6) errors.phone = 'Please enter a contact number.';
  if (!address || String(address).trim().length < 4) errors.address = 'Please enter your street address.';
  if (!city || String(city).trim().length < 2) errors.city = 'Please enter your city.';
  if (!postal || String(postal).trim().length < 3) errors.postal = 'Please enter your postal code.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', errors });

  const items = await cartFor(req.owner);
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty.' });

  const subtotal = Number(items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0).toFixed(2));
  const delivery = DELIVERY[deliveryMethod] || DELIVERY.standard;
  const shipping = subtotal >= 600 ? 0 : delivery.price;
  const discountRow = await findCode(discountCode);
  const discount = discountRow ? Number(((subtotal * discountRow.percent) / 100).toFixed(2)) : 0;
  const total = Number((subtotal + shipping - discount).toFixed(2));

  const reference = `AURA-${Math.floor(100000 + Math.random() * 899999)}`;

  const { rows: orderRows } = await query(
    `insert into orders (reference, user_id, email, name, phone, address, city, postal, delivery_method,
      payment_method, subtotal, shipping, discount, total, discount_code, note, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'pending') returning *`,
    [
      reference,
      req.user ? req.user.id : null,
      String(email).trim(),
      String(name).trim(),
      String(phone).trim(),
      String(address).trim(),
      String(city).trim(),
      String(postal).trim(),
      deliveryMethod,
      paymentMethod,
      subtotal,
      shipping,
      discount,
      total,
      discountRow ? discountRow.code : null,
      note ? String(note).slice(0, 500) : null,
    ]
  );

  for (const item of items) {
    await query(
      `insert into order_items (order_id, product_id, name, image, color, price, qty)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [orderRows[0].id, item.product_id, item.name, item.image, item.color || null, item.price, item.qty]
    );
    await query('update products set stock = greatest(stock - $1, 0) where id = $2', [item.qty, item.product_id]);
  }

  await query('delete from cart_items where owner = $1', [req.owner]);

  res.status(201).json({
    order: {
      reference: orderRows[0].reference,
      total,
      status: orderRows[0].status,
      paymentMethod,
      delivery: delivery.label,
      deliveryDays: delivery.days,
    },
  });
});

router.get('/orders', requireAuth, async (req, res) => {
  const { rows } = await query(
    `select o.*, (select count(*)::int from order_items i where i.order_id = o.id) as item_count
     from orders o where o.user_id = $1 order by o.created_at desc`,
    [req.user.id]
  );
  res.json({
    orders: rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      status: row.status,
      total: Number(row.total),
      itemCount: row.item_count,
      createdAt: row.created_at,
      deliveryMethod: row.delivery_method,
    })),
  });
});

router.get('/orders/:reference', requireAuth, async (req, res) => {
  const { rows } = await query('select * from orders where reference = $1 and user_id = $2', [
    req.params.reference,
    req.user.id,
  ]);
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
  const order = rows[0];
  const { rows: items } = await query('select * from order_items where order_id = $1', [order.id]);
  res.json({
    order: {
      id: order.id,
      reference: order.reference,
      status: order.status,
      email: order.email,
      name: order.name,
      phone: order.phone,
      address: order.address,
      city: order.city,
      postal: order.postal,
      deliveryMethod: order.delivery_method,
      paymentMethod: order.payment_method,
      subtotal: Number(order.subtotal),
      shipping: Number(order.shipping),
      discount: Number(order.discount),
      total: Number(order.total),
      discountCode: order.discount_code,
      createdAt: order.created_at,
      items: items.map((item) => ({
        name: item.name,
        image: item.image,
        color: item.color,
        price: Number(item.price),
        qty: item.qty,
      })),
    },
  });
});

export default router;
