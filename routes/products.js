const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { query, run } = require('../db/database');
const { requireSeller } = require('../middleware/auth');

// Public: list all products
router.get('/', (req, res) => {
  try {
    const { category, brand, search } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    if (category) { sql += ' AND category=?'; params.push(category); }
    if (brand) { sql += ' AND brand=?'; params.push(brand); }
    if (search) { sql += ' AND (name LIKE ? OR brand LIKE ? OR description LIKE ?)'; params.push('%'+search+'%','%'+search+'%','%'+search+'%'); }
    sql += ' ORDER BY featured DESC, created_at DESC';
    res.json(query(sql, params));
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

// Public: brands list
router.get('/brands', (req, res) => {
  try {
    const rows = query('SELECT DISTINCT brand, seller_handle FROM products WHERE brand IS NOT NULL ORDER BY brand');
    const map = {};
    rows.forEach(r => { if (!map[r.brand]) map[r.brand] = { name: r.brand, handle: r.seller_handle }; });
    res.json(Object.values(map));
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

// Public: categories list
router.get('/categories', (req, res) => {
  try {
    res.json(query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category').map(r => r.category));
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

// Seller: get only their products
router.get('/mine', requireSeller, (req, res) => {
  try {
    res.json(query('SELECT * FROM products WHERE seller_id=? ORDER BY created_at DESC', [req.seller.id]));
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

// Seller: create product
router.post('/', requireSeller, (req, res) => {
  try {
    const { name, price, image_url, description, brand, category, seller_handle } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price are required' });
    const id = uuidv4().split('-')[0];
    run('INSERT INTO products (id,seller_id,name,price,image_url,description,brand,category,seller_handle) VALUES (?,?,?,?,?,?,?,?,?)',
      [id, req.seller.id, name, parseInt(price), image_url||'', description||'', brand||req.seller.shop_name||'My Brand', category||'Fashion', seller_handle||'@seller']);
    [
      { name:'Priya M.', rating:5, comment:'Absolutely loved the quality! Fast delivery too.' },
      { name:'Rahul S.', rating:4, comment:'Great product, exactly as described. Will buy again!' },
      { name:'Anjali K.', rating:5, comment:'Super happy with my purchase. Highly recommend!' }
    ].forEach(r => run('INSERT INTO reviews (id,product_id,reviewer_name,rating,comment) VALUES (?,?,?,?,?)',
      [uuidv4(), id, r.name, r.rating, r.comment]));
    res.json({ success:true, id, link:'/p/'+id });
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Public: get single product
router.get('/:id', (req, res) => {
  try {
    const rows = query('SELECT * FROM products WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

// Public: get reviews
router.get('/:id/reviews', (req, res) => {
  try {
    res.json(query('SELECT * FROM reviews WHERE product_id=? ORDER BY created_at DESC', [req.params.id]));
  } catch(e) { res.status(500).json({ error: 'Failed' }); }
});

module.exports = router;
