require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));

const send = f => (req, res) => res.sendFile(path.join(__dirname, 'public', f));
app.get('/',          send('index.html'));
app.get('/login',     send('login.html'));
app.get('/explore',   send('explore.html'));
app.get('/brand',     send('brand.html'));
app.get('/seller',       send('seller.html'));
app.get('/seller-login', send('seller-login.html'));
app.get('/profile',      send('profile.html'));
app.get('/p/:id',     send('product.html'));
app.get('/success',   send('success.html'));
app.get('/profile',   send('profile.html'));

getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`\n✅ Oryx → http://localhost:${PORT}\n`);
  });
}).catch(err => { console.error('DB init failed:', err); process.exit(1); });
