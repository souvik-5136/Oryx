const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { query, run } = require('../db/database');
const { requireSeller } = require('../middleware/auth');

let Razorpay, razorpay;
try {
  Razorpay = require('razorpay');
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }
} catch(e) {}

// Create Razorpay order (public - any customer can buy)
router.post('/create-order', async (req, res) => {
  try {
    const { product_id, amount } = req.body;
    if (!product_id || !amount) return res.status(400).json({ error: 'product_id and amount required' });
    const orderId = uuidv4();

    if (!razorpay) {
      run('INSERT INTO orders (id,product_id,razorpay_order_id,payment_status) VALUES (?,?,?,?)',
        [orderId, product_id, 'demo_order_'+orderId, 'pending']);
      return res.json({ order_id: 'demo_order_'+orderId, internal_order_id: orderId, amount: amount*100, currency:'INR', key:'demo_key', demo_mode:true });
    }

    const rzpOrder = await razorpay.orders.create({ amount: amount*100, currency:'INR', receipt: orderId });
    run('INSERT INTO orders (id,product_id,razorpay_order_id,payment_status) VALUES (?,?,?,?)',
      [orderId, product_id, rzpOrder.id, 'pending']);
    res.json({ order_id: rzpOrder.id, internal_order_id: orderId, amount: rzpOrder.amount, currency: rzpOrder.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Confirm order after payment (public)
router.post('/confirm', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, customer_name, customer_phone, customer_address, customer_id } = req.body;
    if (!razorpay_order_id) return res.status(400).json({ error: 'Order ID required' });
    run(`UPDATE orders SET payment_id=?,customer_name=?,customer_phone=?,customer_address=?,customer_id=?,payment_status='paid' WHERE razorpay_order_id=?`,
      [razorpay_payment_id||'demo_'+Date.now(), customer_name, customer_phone, customer_address, customer_id||null, razorpay_order_id]);
    const rows = query('SELECT * FROM orders WHERE razorpay_order_id=?', [razorpay_order_id]);
    res.json({ success: true, order: rows[0] });
  } catch(e) {
    res.status(500).json({ error: 'Failed to confirm order' });
  }
});

// Seller: get only their own orders
router.get('/my', requireSeller, (req, res) => {
  try {
    const rows = query(`
      SELECT o.*, p.name as product_name, p.price as product_price
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE p.seller_id = ?
      ORDER BY o.created_at DESC
    `, [req.seller.id]);
    res.json(rows);
  } catch(e) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Customer: get their own order history
router.get('/history', (req, res) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const jwt = require('jsonwebtoken');
    const user = jwt.verify(token, process.env.JWT_SECRET || 'oryx-secret-key-change-in-production');
    const rows = query(`
      SELECT o.*, p.name as product_name, p.price as product_price, p.image_url
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE o.customer_id = ?
      ORDER BY o.created_at DESC
    `, [user.id]);
    res.json(rows);
  } catch(e) {
    res.status(401).json({ error: 'Login required' });
  }
});

module.exports = router;
