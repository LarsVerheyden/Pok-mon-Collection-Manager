import { Router } from 'express';
import { getCollection } from '../database';
import bcrypt from 'bcrypt';

const router = Router();

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  const error = req.session.error;
  req.session.error = undefined;
  res.render('login', { error: error || undefined });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const users = getCollection<any>('users');
  const user = await users.findOne({ username });
  if (!user) return res.render('login', { error: 'Invalid username or password' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.render('login', { error: 'Invalid username or password' });

  req.session.user = { username: user.username, role: user.role };
  res.redirect('/');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', { error: null });
});

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const users = getCollection<any>('users');
  const existing = await users.findOne({ username });
  if (existing) return res.render('register', { error: 'Username already exists' });
  const hashed = await bcrypt.hash(password, 10);
  await users.insertOne({ username, password: hashed, role: 'USER' });
  res.redirect('/login');
});

export default router;