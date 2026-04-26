const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'oryx-secret-key-change-in-production';

function requireSeller(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Login required' });
    const user = jwt.verify(token, JWT_SECRET);
    if (user.role !== 'seller') return res.status(403).json({ error: 'Seller account required' });
    req.seller = user;
    next();
  } catch(e) {
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

function requireCustomer(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Login required' });
    const user = jwt.verify(token, JWT_SECRET);
    if (user.role !== 'customer') return res.status(403).json({ error: 'Customer account required' });
    req.customer = user;
    next();
  } catch(e) {
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

module.exports = { requireSeller, requireCustomer };
