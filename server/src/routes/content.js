import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/contact', async (req, res) => {
  const { name = '', email = '', subject = '', message = '' } = req.body || {};
  if (String(name).trim().length < 2) return res.status(400).json({ error: 'لطفاً نام خود را وارد کنید.' });
  if (!EMAIL.test(String(email))) return res.status(400).json({ error: 'لطفاً یک ایمیل معتبر وارد کنید.' });
  if (String(message).trim().length < 10) {
    return res.status(400).json({ error: 'لطفاً چند کلمه بیشتر درباره درخواست خود بنویسید.' });
  }
  await query('insert into contact_messages (name, email, subject, message) values (?,?,?,?)', [
    String(name).trim(),
    String(email).trim(),
    String(subject || 'درخواست عمومی'),
    String(message).trim(),
  ]);
  res.status(201).json({ ok: true, message: 'سپاسگزاریم — استودیو حداکثر تا یک روز کاری پاسخ می‌دهد.' });
});

router.post('/newsletter', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'لطفاً یک ایمیل معتبر وارد کنید.' });
  await query('insert ignore into newsletter (email) values (?)', [email]);
  res.status(201).json({ ok: true, message: 'در فهرست ما ثبت شدید. منتظر شماره بعدی باشید.' });
});

export default router;
