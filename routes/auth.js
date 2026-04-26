const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query, run } = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'oryx-secret-key-change-in-production';
const TOKEN_EXPIRY = '7d';

function makeToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

// ── CUSTOMER REGISTER ──
router.post('/customer/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (query('SELECT id FROM customers WHERE email=?', [email.toLowerCase()]).length) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }
    const id = uuidv4();
    const hash = await bcrypt.hash(password, 10);
    run('INSERT INTO customers (id,name,email,password_hash) VALUES (?,?,?,?)',
      [id, name, email.toLowerCase(), hash]);
    const token = makeToken({ id, name, email: email.toLowerCase(), role: 'customer' });
    res.json({ token, user: { id, name, email: email.toLowerCase(), role: 'customer' } });
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ── CUSTOMER LOGIN ──
router.post('/customer/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const rows = query('SELECT * FROM customers WHERE email=?', [email.toLowerCase()]);
    if (!rows.length) return res.status(401).json({ error: 'No account found with this email' });
    const customer = rows[0];
    const valid = await bcrypt.compare(password, customer.password_hash);
    if (!valid) return res.status(401).json({ error: 'Incorrect password' });
    const token = makeToken({ id: customer.id, name: customer.name, email: customer.email, role: 'customer' });
    res.json({ token, user: { id: customer.id, name: customer.name, email: customer.email, role: 'customer' } });
  } catch(e) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ── SELLER REGISTER ──
router.post('/seller/register', async (req, res) => {
  try {
    const { shop_name, email, password, instagram_handle } = req.body;
    if (!shop_name || !email || !password) return res.status(400).json({ error: 'Shop name, email and password required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (query('SELECT id FROM sellers WHERE email=?', [email.toLowerCase()]).length) {
      return res.status(400).json({ error: 'A seller account with this email already exists' });
    }
    const id = uuidv4();
    const hash = await bcrypt.hash(password, 10);
    run('INSERT INTO sellers (id,shop_name,email,password_hash,instagram_handle) VALUES (?,?,?,?,?)',
      [id, shop_name, email.toLowerCase(), hash, instagram_handle || '']);
    const token = makeToken({ id, shop_name, email: email.toLowerCase(), role: 'seller' });
    res.json({ token, user: { id, shop_name, email: email.toLowerCase(), role: 'seller' } });
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ── SELLER LOGIN ──
router.post('/seller/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const rows = query('SELECT * FROM sellers WHERE email=?', [email.toLowerCase()]);
    if (!rows.length) return res.status(401).json({ error: 'No seller account found with this email' });
    const seller = rows[0];
    const valid = await bcrypt.compare(password, seller.password_hash);
    if (!valid) return res.status(401).json({ error: 'Incorrect password' });
    const token = makeToken({ id: seller.id, shop_name: seller.shop_name, email: seller.email, role: 'seller' });
    res.json({ token, user: { id: seller.id, shop_name: seller.shop_name, email: seller.email, role: 'seller' } });
  } catch(e) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ── VERIFY TOKEN (used by frontend to check session) ──
router.get('/me', (req, res) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token' });
    const user = jwt.verify(token, JWT_SECRET);
    res.json({ user });
  } catch(e) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

module.exports = router;
