import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

import { initDb, query } from './db.js';
import { seedIfEmpty } from './seed.js';
import { publicUser } from './auth.js';
import catalogRoutes from './routes/catalog.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import accountRoutes from './routes/account.js';
import adminRoutes from './routes/admin.js';
import contentRoutes from './routes/content.js';

const PORT = Number(process.env.PORT || 4000);
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/app/uploads';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '1h' }));

const COOKIE = 'aura_sid';
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === '1',
  path: '/',
  maxAge: 1000 * 60 * 60 * 24 * 365,
};

app.use(async (req, res, next) => {
  try {
    let sid = req.cookies[COOKIE];
    if (!sid || typeof sid !== 'string' || sid.length < 16) {
      sid = crypto.randomUUID();
      res.cookie(COOKIE, sid, cookieOptions);
    }
    req.sid = sid;
    const { rows } = await query(
      `select u.* from sessions s join users u on u.id = s.user_id where s.id = $1`,
      [sid]
    );
    req.user = rows[0] || null;
    req.owner = req.user ? `u:${req.user.id}` : `g:${sid}`;
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/api/health', async (_req, res) => {
  await query('select 1');
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.use('/api', catalogRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);
app.use('/api', accountRoutes);
app.use('/api', contentRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

async function waitForDatabase(attempts = 30) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await query('select 1');
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

async function start() {
  await waitForDatabase();
  await initDb();
  await seedIfEmpty();
  app.listen(PORT, '0.0.0.0', () => console.log(`AURA api listening on ${PORT}`));
}

start().catch((error) => {
  console.error('Failed to start API', error);
  process.exit(1);
});
