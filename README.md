# Oryx 🦌
**Marketplace + checkout platform for Instagram & WhatsApp sellers in India**

Browse indie brands on the homepage. Sellers get a dedicated hub to create product links and track orders. Customers pay via Razorpay.

---

## Quick Start

```bash
npm install
cp .env.example .env   # Add Razorpay keys (optional — demo mode works without)
node server.js
```

Open **http://localhost:3000**

---

## Pages

| Page | URL | Who uses it |
|------|-----|-------------|
| Marketplace | `/` | Customers browse brands & products |
| Product Page | `/p/:id` | Customer views product + buys |
| Seller Hub | `/seller` | Seller creates products + views orders |
| Success | `/success` | Post-payment confirmation |

---

## Project Structure

```
oryx/
├── server.js                  # Express entry point
├── db/database.js             # sql.js SQLite wrapper
├── routes/
│   ├── products.js            # CRUD + brands + categories + search
│   └── orders.js              # Razorpay order creation + confirm + list
├── public/
│   ├── index.html             # 🏠 Marketplace homepage
│   ├── seller.html            # 🏪 Seller hub (create + dashboard tabs)
│   ├── product.html           # 🛒 Customer product page
│   ├── success.html           # ✅ Order confirmation
│   ├── css/home.css           # Shared styles (coral/saffron theme)
│   └── js/home.js             # Marketplace JS (search, filter, brands)
├── .env.example
└── .gitignore
```

---

## API Endpoints

### Products
- `GET /api/products` — List all (supports `?category=`, `?brand=`, `?search=`)
- `GET /api/products/brands` — Unique brand list
- `GET /api/products/categories` — Unique category list
- `POST /api/products` — Create product
- `GET /api/products/:id` — Get single product
- `GET /api/products/:id/reviews` — Get reviews

### Orders
- `POST /api/orders/create-order` — Create Razorpay order
- `POST /api/orders/confirm` — Save customer details after payment
- `GET /api/orders` — List all orders (for seller dashboard)

---

## Razorpay Setup

Add keys to `.env`:
```
RAZORPAY_KEY_ID=rzp_live_xxxx
RAZORPAY_KEY_SECRET=xxxx
```
Get from: https://dashboard.razorpay.com/app/keys

Without keys → **demo mode** (full flow simulated, no real charge).

---

## Demo Brands (pre-seeded)
- 🧵 **Kala Studio** — Ethnic wear from Jaipur artisans
- 🪔 **Mitti Jewels** — Handcrafted terracotta jewellery  
- ☕ **Chai Chronicles** — Artisan chai blends & kits
- 🎨 **Rang Collective** — Folk art bags & accessories
- 🏡 **Ghar Decor** — Handmade home decor
