import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/contact', async (req, res) => {
  const { name = '', email = '', subject = '', message = '' } = req.body || {};
  if (String(name).trim().length < 2) return res.status(400).json({ error: 'Please tell us your name.' });
  if (!EMAIL.test(String(email))) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (String(message).trim().length < 10) {
    return res.status(400).json({ error: 'Please write a few more words about your enquiry.' });
  }
  await query('insert into contact_messages (name, email, subject, message) values ($1,$2,$3,$4)', [
    String(name).trim(),
    String(email).trim(),
    String(subject || 'General enquiry'),
    String(message).trim(),
  ]);
  res.status(201).json({ ok: true, message: 'Thank you — our studio replies within one working day.' });
});

router.post('/newsletter', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  await query('insert into newsletter (email) values ($1) on conflict do nothing', [email]);
  res.status(201).json({ ok: true, message: 'You are on the list. Look out for our next edit.' });
});

export default router;
