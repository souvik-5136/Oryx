const BRAND_EMOJIS = {
  'Kala Studio':'🧵','Mitti Jewels':'🪔','Chai Chronicles':'☕',
  'Rang Collective':'🎨','Ghar Decor':'🏡','Handloom House':'🪡','default':'🛍️'
};
const BRAND_COLORS = ['#FF6B6B','#FF9A3C','#6BCB77','#4D96FF','#C77DFF','#FFD93D'];

let searchTimer;

function esc(s){ const d=document.createElement('div'); d.textContent=s||''; return d.innerHTML; }

async function init() {
  await Promise.all([loadCategories(), loadBrands(), loadProducts()]);
}

async function loadCategories() {
  const cats = await fetch('/api/products/categories').then(r=>r.json()).catch(()=>[]);
  const bar = document.getElementById('categories-bar');
  cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'cat-pill'; btn.textContent = cat; btn.dataset.cat = cat;
    btn.onclick = () => filterByCategory(cat, btn);
    bar.appendChild(btn);
  });
}

async function loadBrands() {
  const brands = await fetch('/api/products/brands').then(r=>r.json()).catch(()=>[]);
  const scroll = document.getElementById('brands-scroll');
  scroll.innerHTML = '';
  brands.forEach((b, i) => {
    const emoji = BRAND_EMOJIS[b.name] || BRAND_EMOJIS.default;
    const color = BRAND_COLORS[i % BRAND_COLORS.length];
    const card = document.createElement('a');
    card.className = 'brand-card'; card.href = '#';
    card.innerHTML = `<span class="brand-emoji">${emoji}</span><span class="brand-name">${esc(b.name)}</span><span class="brand-handle">${esc(b.handle||'')}</span>`;
    card.addEventListener('mouseenter', ()=>{ card.style.borderColor=color; card.style.boxShadow=`0 8px 24px ${color}30`; });
    card.addEventListener('mouseleave', ()=>{ card.style.borderColor='var(--border)'; card.style.boxShadow=''; });
    card.onclick = e => { e.preventDefault(); filterByBrand(b.name); };
    scroll.appendChild(card);
  });
}

async function loadProducts(params={}) {
  const qs = new URLSearchParams(params).toString();
  const products = await fetch('/api/products'+(qs?'?'+qs:'')).then(r=>r.json()).catch(()=>[]);
  renderProducts(products);
}

function renderProducts(products) {
  const grid = document.getElementById('product-grid');
  const count = document.getElementById('products-count');
  count.textContent = products.length + ' items';
  if (!products.length) {
    grid.innerHTML = `<div class="empty"><span style="font-size:40px;display:block;margin-bottom:12px;">🔍</span><p style="font-weight:700;color:var(--ink-soft);">Nothing here yet!</p><p style="font-size:13px;margin-top:6px;">Try a different search or category.</p></div>`;
    return;
  }
  grid.innerHTML = products.map((p,i) => `
    <a href="/p/${p.id}" class="product-card" style="animation:fadeUp .4s ${i*.05}s ease both;">
      ${p.featured ? '<span class="product-card-badge">⭐ Featured</span>' : ''}
      ${p.image_url
        ? `<img class="product-card-img" src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML='<div class=\\'product-card-img-placeholder\\'>📦</div>'">`
        : `<div class="product-card-img-placeholder">📦</div>`}
      <div class="product-card-body">
        <div class="product-card-brand">${esc(p.brand||'')}</div>
        <div class="product-card-name">${esc(p.name)}</div>
        <div class="product-card-price"><span>₹</span>${Number(p.price).toLocaleString('en-IN')}</div>
      </div>
    </a>
  `).join('');
}

function filterByCategory(cat, btn) {
  document.querySelectorAll('.cat-pill').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('products-title').textContent = cat ? `✦ ${cat}` : '✦ All Products';
  loadProducts(cat ? {category:cat} : {});
}

function filterByBrand(brand) {
  window.scrollTo({top:document.querySelector('.section').offsetTop-70,behavior:'smooth'});
  document.getElementById('products-title').textContent = `✦ ${brand}`;
  loadProducts({brand});
  document.querySelectorAll('.cat-pill').forEach(p=>p.classList.remove('active'));
  document.querySelector('.cat-pill[data-cat=""]').classList.add('active');
}

document.getElementById('search-input').addEventListener('input', function() {
  clearTimeout(searchTimer);
  const q = this.value.trim();
  searchTimer = setTimeout(()=>{
    document.getElementById('products-title').textContent = q ? `✦ Results for "${q}"` : '✦ All Products';
    loadProducts(q?{search:q}:{});
  }, 320);
});

init();
