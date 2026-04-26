# Code map (functions & parts)

This is a quick inventory of the moving parts in this repo: **backend (Express)**, **DB layer (sql.js/SQLite file)**, and **frontend (static HTML/CSS + browser JS)**.

---

## Backend entrypoint

### `server.js`

- **`send(f)`**: small helper that returns an Express handler that serves `public/<f>` via `res.sendFile(...)`.
- **Express setup**
  - **Middleware**: `cors()`, `express.json()`, `express.static(public/)`
  - **Route mounts**
    - `app.use('/api/products', require('./routes/products'))`
    - `app.use('/api/orders', require('./routes/orders'))`
  - **Page routes**
    - `GET /` → `public/index.html`
    - `GET /explore` → `public/explore.html`
    - `GET /seller` → `public/seller.html`
    - `GET /p/:id` → `public/product.html`
    - `GET /success` → `public/success.html`
- **Startup**
  - **`getDb()`**: initializes/loads DB before starting the HTTP server.

---

## Database layer

### `db/database.js`

- **Constants / state**
  - **`DB_PATH`**: points to `db/oryx.db`
  - **`db`**: singleton sql.js `Database` instance

- **`async getDb()`**
  - Loads sql.js, opens existing `oryx.db` if present (or creates a new in-memory DB).
  - Creates tables (if missing): `products`, `orders`, `reviews`.
  - Calls `saveDb()` once after ensuring schema.
  - Returns the singleton `db`.

- **`saveDb()`**
  - Exports the in-memory DB to bytes (`db.export()`) and writes them to `DB_PATH`.

- **`query(sql, params=[])`**
  - Prepares + binds parameters, iterates rows via `stmt.step()`, returns an array of objects (`stmt.getAsObject()`), then frees statement.

- **`run(sql, params=[])`**
  - Executes a write (`db.run(...)`) and immediately persists via `saveDb()`.

- **Exports**
  - `module.exports = { getDb, query, run, saveDb }`

---

## API routes

### `routes/products.js` (mounted at `/api/products`)

- **`GET /`** — list products (supports filters)
  - Query params:
    - `category`: exact match
    - `brand`: exact match
    - `search`: LIKE match on `name`, `brand`, `description`
  - Sort: `featured DESC, created_at DESC`
  - Uses: `query(sql, params)`

- **`GET /brands`** — unique brands list
  - Reads `brand, seller_handle` and de-dupes by brand name in JS before responding.

- **`GET /categories`** — unique category list
  - Returns just category strings.

- **`POST /`** — create product
  - Body: `name`, `price`, `image_url`, `description`, `brand`, `category`, `seller_handle`
  - Generates short id: `uuidv4().split('-')[0]`
  - Inserts product into `products`
  - Seeds 3 demo reviews into `reviews` for that product
  - Response: `{ success: true, id, link: '/p/'+id }`
  - Uses: `run(...)`

- **`GET /:id`** — get product by id
  - 404 if missing.

- **`GET /:id/reviews`** — list reviews for product
  - Sort: `created_at DESC`

### `routes/orders.js` (mounted at `/api/orders`)

- **Razorpay initialization**
  - Attempts `require('razorpay')`
  - Creates `razorpay` client only if `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set.
  - Otherwise runs in **demo mode**.

- **`POST /create-order`** — create an order (demo or Razorpay)
  - Body: `product_id`, `amount` (required)
  - Creates internal `orderId = uuidv4()`
  - **Demo mode**:
    - Inserts row into `orders` with `razorpay_order_id = 'demo_order_<orderId>'`, `payment_status='pending'`
    - Returns mock payload: `{ order_id, internal_order_id, amount: amount*100, currency:'INR', key:'demo_key', demo_mode:true }`
  - **Live mode**:
    - Calls `razorpay.orders.create({ amount: amount*100, currency:'INR', receipt: orderId })`
    - Inserts row into `orders` with real Razorpay order id.
    - Returns `{ order_id, internal_order_id, amount, currency, key: process.env.RAZORPAY_KEY_ID }`

- **`POST /confirm`** — mark paid + save customer details
  - Body: `razorpay_order_id` (required), plus optional `razorpay_payment_id`, `customer_name`, `customer_phone`, `customer_address`
  - Updates matching row, sets `payment_status='paid'`
  - If `razorpay_payment_id` missing (demo), fills with `demo_<timestamp>`
  - Returns `{ success:true, order:<row> }`

- **`GET /`** — dashboard list all orders
  - Left-joins products to include `product_name`, `product_price`
  - Sort: `created_at DESC`

---

## Frontend (browser)

### `public/js/home.js` (used by marketplace pages)

- **Data/constants**
  - **`BRAND_EMOJIS`**: brand → emoji mapping (+ `default`)
  - **`BRAND_COLORS`**: palette used for hover effects
  - **`searchTimer`**: used to debounce search input

- **`esc(s)`**
  - HTML-escapes user/data strings using a temporary `div` and `textContent`.

- **`init()`**
  - Loads initial UI data in parallel: `loadCategories()`, `loadBrands()`, `loadProducts()`.

- **`loadCategories()`**
  - Fetches `GET /api/products/categories`
  - Builds category pill buttons in `#categories-bar`
  - Wires click to `filterByCategory(cat, btn)`

- **`loadBrands()`**
  - Fetches `GET /api/products/brands`
  - Builds brand cards in `#brands-scroll`
  - Adds hover styling and click handler → `filterByBrand(b.name)`

- **`loadProducts(params={})`**
  - Fetches `GET /api/products` with querystring filters
  - Calls `renderProducts(products)`

- **`renderProducts(products)`**
  - Updates `#products-count`
  - Renders product cards into `#product-grid`
  - Handles empty state UI
  - Handles image fallback to 📦 placeholder via `onerror`

- **`filterByCategory(cat, btn)`**
  - Updates active pill styling
  - Updates `#products-title`
  - Calls `loadProducts({category:cat})` (or `{}` for all)

- **`filterByBrand(brand)`**
  - Scrolls to products section
  - Updates `#products-title`
  - Calls `loadProducts({brand})`
  - Clears active category pill and activates the “All” pill (`data-cat=""`)

- **Search input listener**
  - Debounced `input` event on `#search-input`
  - After 320ms: updates title + calls `loadProducts({search:q})` (or `{}` when empty)

---

## Static assets (no JS functions)

- **HTML**: `public/index.html`, `public/explore.html`, `public/seller.html`, `public/product.html`, `public/success.html`, `public/dashboard.html`
- **CSS**: `public/css/home.css`, `public/css/oryx.css`, `public/css/style.css`

