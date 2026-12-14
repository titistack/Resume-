import { Router } from 'express';
import { query } from '../db.js';
import { hashPassword, verifyPassword, publicUser, newToken, requireAuth } from '../auth.js';

const router = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOKIE = 'aura_sid';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === '1',
  path: '/',
  maxAge: 1000 * 60 * 60 * 24 * 365,
};

async function mergeGuestData(userId, sid) {
  const guestOwner = `g:${sid}`;
  const userOwner = `u:${userId}`;

  const { rows: guestCart } = await query(
    'select product_id, color, qty from cart_items where owner = ?',
    [guestOwner]
  );
  for (const row of guestCart) {
    await query(
      `insert into cart_items (owner, product_id, color, qty) values (?,?,?,?)
       on duplicate key update qty = least(qty + values(qty), 99)`,
      [userOwner, row.product_id, row.color || '', row.qty]
    );
  }
  await query('delete from cart_items where owner = ?', [guestOwner]);

  const { rows: guestWishlist } = await query('select product_id from wishlist where owner = ?', [guestOwner]);
  for (const row of guestWishlist) {
    await query('insert ignore into wishlist (owner, product_id) values (?,?)', [userOwner, row.product_id]);
  }
  await query('delete from wishlist where owner = ?', [guestOwner]);
}

router.post('/auth/signup', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2) return res.status(400).json({ error: 'لطفاً نام و نام خانوادگی خود را وارد کنید.' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'لطفاً یک ایمیل معتبر وارد کنید.' });
  if (password.length < 8) return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });

  const { rows: existing } = await query('select id from users where email = ?', [email]);
  if (existing[0]) return res.status(409).json({ error: 'حسابی با این ایمیل از قبل وجود دارد.' });

  const passwordHash = await hashPassword(password);
  const inserted = await query('insert into users (name, email, password_hash) values (?,?,?)', [
    name,
    email,
    passwordHash,
  ]);
  const { rows } = await query('select * from users where id = ?', [inserted.insertId]);
  const user = rows[0];
  await query('insert into sessions (id, user_id) values (?,?) on duplicate key update user_id = values(user_id)', [
    req.sid,
    user.id,
  ]);
  await mergeGuestData(user.id, req.sid);
  res.cookie(COOKIE, req.sid, cookieOptions);
  res.status(201).json({ user: publicUser(user) });
});

router.post('/auth/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const { rows } = await query('select * from users where email = ?', [email]);
  const user = rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'ایمیل یا رمز عبور نادرست است.' });
  }
  await query('insert into sessions (id, user_id) values (?,?) on duplicate key update user_id = values(user_id)', [
    req.sid,
    user.id,
  ]);
  await mergeGuestData(user.id, req.sid);
  res.cookie(COOKIE, req.sid, cookieOptions);
  res.json({ user: publicUser(user) });
});

router.post('/auth/logout', async (req, res) => {
  await query('delete from sessions where id = ?', [req.sid]);
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});

router.patch('/auth/profile', requireAuth, async (req, res) => {
  const name = String(req.body.name || req.user.name).trim();
  const phone = String(req.body.phone ?? req.user.phone ?? '').trim();
  if (name.length < 2) return res.status(400).json({ error: 'لطفاً نام و نام خانوادگی خود را وارد کنید.' });

  await query('update users set name = ?, phone = ? where id = ?', [name, phone, req.user.id]);
  const { rows } = await query('select * from users where id = ?', [req.user.id]);
  res.json({ user: publicUser(rows[0]) });
});

router.post('/auth/password', requireAuth, async (req, res) => {
  const current = String(req.body.currentPassword || '');
  const next = String(req.body.newPassword || '');
  if (next.length < 8) return res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.' });
  if (!(await verifyPassword(current, req.user.password_hash))) {
    return res.status(400).json({ error: 'رمز عبور فعلی نادرست است.' });
  }
  await query('update users set password_hash = ? where id = ?', [await hashPassword(next), req.user.id]);
  res.json({ ok: true });
});

router.post('/auth/forgot-password', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { rows } = await query('select id from users where email = ?', [email]);
  const payload = { ok: true, message: 'اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی ارسال می‌شود.' };

  if (rows[0]) {
    const token = newToken();
    await query(
      'insert into password_resets (token, user_id, expires_at) values (?,?, date_add(now(), interval 1 hour))',
      [token, rows[0].id]
    );
    // No transactional email provider is configured in this environment, so the
    // reset link is returned to the client outside production for testing.
    if (process.env.NODE_ENV !== 'production') payload.resetToken = token;
  }
  res.json(payload);
});

router.post('/auth/reset-password', async (req, res) => {
  const token = String(req.body.token || '');
  const password = String(req.body.password || '');
  if (password.length < 8) return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });

  const { rows } = await query(
    'select user_id from password_resets where token = ? and expires_at > now()',
    [token]
  );
  if (!rows[0]) return res.status(400).json({ error: 'این لینک بازیابی نامعتبر یا منقضی شده است.' });

  await query('update users set password_hash = ? where id = ?', [await hashPassword(password), rows[0].user_id]);
  await query('delete from password_resets where user_id = ?', [rows[0].user_id]);
  await query('delete from sessions where user_id = ?', [rows[0].user_id]);
  res.json({ ok: true });
});

router.get('/account/addresses', requireAuth, async (req, res) => {
  const { rows } = await query('select * from addresses where user_id = ? order by created_at desc', [req.user.id]);
  res.json({
    addresses: rows.map((row) => ({
      id: row.id,
      label: row.label,
      name: row.name,
      line1: row.line1,
      city: row.city,
      postal: row.postal,
      phone: row.phone,
    })),
  });
});

router.post('/account/addresses', requireAuth, async (req, res) => {
  const { label = 'خانه', name = '', line1 = '', city = '', postal = '', phone = '' } = req.body || {};
  if (String(line1).trim().length < 4 || String(city).trim().length < 2) {
    return res.status(400).json({ error: 'لطفاً آدرس و شهر را وارد کنید.' });
  }
  const inserted = await query(
    'insert into addresses (user_id, label, name, line1, city, postal, phone) values (?,?,?,?,?,?,?)',
    [
      req.user.id,
      String(label),
      String(name || req.user.name),
      String(line1),
      String(city),
      String(postal),
      String(phone),
    ]
  );
  const { rows } = await query('select * from addresses where id = ?', [inserted.insertId]);
  res.status(201).json({ address: rows[0] });
});

router.delete('/account/addresses/:id', requireAuth, async (req, res) => {
  await query('delete from addresses where id = ? and user_id = ?', [Number(req.params.id), req.user.id]);
  res.json({ ok: true });
});

export default router;
