import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

const DELIVERY = {
  standard: { label: 'ارسال استاندارد', price: 24, days: '۵ تا ۷ روز کاری' },
  express: { label: 'ارسال اکسپرس', price: 39, days: '۲ تا ۳ روز کاری' },
  studio: { label: 'نصب و راه‌اندازی توسط تیم استودیو', price: 79, days: 'زمان‌بندی با تیم ما' },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function cartFor(owner) {
  const { rows } = await query(
    `select ci.id, ci.qty, ci.color, p.id as product_id, p.name, p.image, p.price, p.stock
     from cart_items ci join products p on p.id = ci.product_id
     where ci.owner = ? order by ci.id asc`,
    [owner]
  );
  return rows;
}

async function findCode(code) {
  if (!code) return null;
  const { rows } = await query('select * from discount_codes where upper(code) = upper(?) and active = 1', [
    String(code).trim(),
  ]);
  return rows[0] || null;
}

router.post('/discounts/validate', async (req, res) => {
  const code = await findCode(req.body.code);
  if (!code) return res.status(404).json({ error: 'این کد تخفیف معتبر نیست یا منقضی شده است.' });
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
  if (!name || String(name).trim().length < 2) errors.name = 'لطفاً نام و نام خانوادگی خود را وارد کنید.';
  if (!EMAIL.test(String(email || ''))) errors.email = 'لطفاً یک ایمیل معتبر وارد کنید.';
  if (!phone || String(phone).replace(/\D/g, '').length < 6) errors.phone = 'لطفاً شماره تماس خود را وارد کنید.';
  if (!address || String(address).trim().length < 4) errors.address = 'لطفاً آدرس خود را وارد کنید.';
  if (!city || String(city).trim().length < 2) errors.city = 'لطفاً شهر خود را وارد کنید.';
  if (!postal || String(postal).trim().length < 3) errors.postal = 'لطفاً کد پستی خود را وارد کنید.';
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'لطفاً فیلدهای مشخص‌شده را بررسی کنید.', errors });
  }

  const items = await cartFor(req.owner);
  if (!items.length) return res.status(400).json({ error: 'سبد خرید شما خالی است.' });

  const subtotal = Number(items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0).toFixed(2));
  const delivery = DELIVERY[deliveryMethod] || DELIVERY.standard;
  const shipping = subtotal >= 600 ? 0 : delivery.price;
  const discountRow = await findCode(discountCode);
  const discount = discountRow ? Number(((subtotal * discountRow.percent) / 100).toFixed(2)) : 0;
  const total = Number((subtotal + shipping - discount).toFixed(2));

  const reference = `AURA-${Math.floor(100000 + Math.random() * 899999)}`;

  const inserted = await query(
    `insert into orders (reference, user_id, email, name, phone, address, city, postal, delivery_method,
      payment_method, subtotal, shipping, discount, total, discount_code, note, status)
     values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending')`,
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

  const { rows: orderRows } = await query('select * from orders where id = ?', [inserted.insertId]);
  const order = orderRows[0];

  for (const item of items) {
    await query(
      'insert into order_items (order_id, product_id, name, image, color, price, qty) values (?,?,?,?,?,?,?)',
      [order.id, item.product_id, item.name, item.image, item.color || null, item.price, item.qty]
    );
    await query('update products set stock = greatest(stock - ?, 0) where id = ?', [item.qty, item.product_id]);
  }

  await query('delete from cart_items where owner = ?', [req.owner]);

  res.status(201).json({
    order: {
      reference: order.reference,
      total,
      status: order.status,
      paymentMethod,
      delivery: delivery.label,
      deliveryDays: delivery.days,
    },
  });
});

router.get('/orders', requireAuth, async (req, res) => {
  const { rows } = await query(
    `select o.*, (select count(*) from order_items i where i.order_id = o.id) as item_count
     from orders o where o.user_id = ? order by o.created_at desc`,
    [req.user.id]
  );
  res.json({
    orders: rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      status: row.status,
      total: Number(row.total),
      itemCount: Number(row.item_count),
      createdAt: row.created_at,
      deliveryMethod: row.delivery_method,
    })),
  });
});

router.get('/orders/:reference', requireAuth, async (req, res) => {
  const { rows } = await query('select * from orders where reference = ? and user_id = ?', [
    req.params.reference,
    req.user.id,
  ]);
  if (!rows[0]) return res.status(404).json({ error: 'سفارش پیدا نشد.' });
  const order = rows[0];
  const { rows: items } = await query('select * from order_items where order_id = ?', [order.id]);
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
