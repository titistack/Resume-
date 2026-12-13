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
  await query(
    `insert into cart_items (owner, product_id, color, qty)
     select 'u:' || $1, product_id, color, qty from cart_items where owner = 'g:' || $2
     on conflict (owner, product_id, color) do update set qty = least(cart_items.qty + excluded.qty, 99)`,
    [userId, sid]
  );
  await query(`delete from cart_items where owner = 'g:' || $1`, [sid]);
  await query(
    `insert into wishlist (owner, product_id)
     select 'u:' || $1, product_id from wishlist where owner = 'g:' || $2
     on conflict do nothing`,
    [userId, sid]
  );
  await query(`delete from wishlist where owner = 'g:' || $1`, [sid]);
}

router.post('/auth/signup', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for your password.' });

  const { rows: existing } = await query('select id from users where email = $1', [email]);
  if (existing[0]) return res.status(409).json({ error: 'An account with this email already exists.' });

  const passwordHash = await hashPassword(password);
  const { rows } = await query(
    'insert into users (name, email, password_hash) values ($1,$2,$3) returning *',
    [name, email, passwordHash]
  );
  const user = rows[0];
  await query('insert into sessions (id, user_id) values ($1,$2) on conflict (id) do update set user_id = $2', [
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
  const { rows } = await query('select * from users where email = $1', [email]);
  const user = rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  await query('insert into sessions (id, user_id) values ($1,$2) on conflict (id) do update set user_id = $2', [
    req.sid,
    user.id,
  ]);
  await mergeGuestData(user.id, req.sid);
  res.cookie(COOKIE, req.sid, cookieOptions);
  res.json({ user: publicUser(user) });
});

router.post('/auth/logout', async (req, res) => {
  await query('delete from sessions where id = $1', [req.sid]);
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});

router.patch('/auth/profile', requireAuth, async (req, res) => {
  const name = String(req.body.name || req.user.name).trim();
  const phone = String(req.body.phone ?? req.user.phone ?? '').trim();
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });

  const { rows } = await query('update users set name = $1, phone = $2 where id = $3 returning *', [
    name,
    phone,
    req.user.id,
  ]);
  res.json({ user: publicUser(rows[0]) });
});

router.post('/auth/password', requireAuth, async (req, res) => {
  const current = String(req.body.currentPassword || '');
  const next = String(req.body.newPassword || '');
  if (next.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for your new password.' });
  if (!(await verifyPassword(current, req.user.password_hash))) {
    return res.status(400).json({ error: 'Your current password is incorrect.' });
  }
  await query('update users set password_hash = $1 where id = $2', [await hashPassword(next), req.user.id]);
  res.json({ ok: true });
});

router.post('/auth/forgot-password', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { rows } = await query('select id from users where email = $1', [email]);
  const payload = { ok: true, message: 'If an account exists for that address, a reset link is on its way.' };

  if (rows[0]) {
    const token = newToken();
    await query(
      `insert into password_resets (token, user_id, expires_at) values ($1,$2, now() + interval '1 hour')`,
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
  if (password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for your password.' });

  const { rows } = await query(
    `select user_id from password_resets where token = $1 and expires_at > now()`,
    [token]
  );
  if (!rows[0]) return res.status(400).json({ error: 'This reset link is invalid or has expired.' });

  await query('update users set password_hash = $1 where id = $2', [await hashPassword(password), rows[0].user_id]);
  await query('delete from password_resets where user_id = $1', [rows[0].user_id]);
  await query('delete from sessions where user_id = $1', [rows[0].user_id]);
  res.json({ ok: true });
});

router.get('/account/addresses', requireAuth, async (req, res) => {
  const { rows } = await query('select * from addresses where user_id = $1 order by created_at desc', [req.user.id]);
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
  const { label = 'Home', name = '', line1 = '', city = '', postal = '', phone = '' } = req.body || {};
  if (String(line1).trim().length < 4 || String(city).trim().length < 2) {
    return res.status(400).json({ error: 'Please enter a street address and city.' });
  }
  const { rows } = await query(
    `insert into addresses (user_id, label, name, line1, city, postal, phone)
     values ($1,$2,$3,$4,$5,$6,$7) returning *`,
    [req.user.id, String(label), String(name || req.user.name), String(line1), String(city), String(postal), String(phone)]
  );
  res.status(201).json({ address: rows[0] });
});

router.delete('/account/addresses/:id', requireAuth, async (req, res) => {
  await query('delete from addresses where id = $1 and user_id = $2', [Number(req.params.id), req.user.id]);
  res.json({ ok: true });
});

export default router;
