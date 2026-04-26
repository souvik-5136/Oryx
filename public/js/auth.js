// Shared auth helpers used across all pages

const Auth = {
  getToken() { return localStorage.getItem('oryx_token'); },
  getUser() {
    try { return JSON.parse(localStorage.getItem('oryx_user')); } catch(e) { return null; }
  },
  isLoggedIn() { return !!this.getToken() && !!this.getUser(); },
  isSeller() { const u = this.getUser(); return u && u.role === 'seller'; },
  isCustomer() { const u = this.getUser(); return u && u.role === 'customer'; },
  logout() { localStorage.removeItem('oryx_token'); localStorage.removeItem('oryx_user'); },

  // Auth headers for API calls
  headers() {
    return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + this.getToken() };
  },

  // Redirect to login if not a seller
  requireSeller() {
    if (!this.isSeller()) { location.href = '/seller-login'; return false; }
    return true;
  },

  // Redirect to login if not logged in
  requireCustomer() {
    if (!this.isLoggedIn()) { location.href = '/login?next=' + encodeURIComponent(location.pathname); return false; }
    return true;
  },

  // Update nav UI based on login state
  updateNav() {
    const user = this.getUser();
    const navRight = document.getElementById('nav-right');
    if (!navRight) return;
    if (!user) {
      navRight.innerHTML = `<a href="/login" style="font-size:13px;font-weight:600;color:var(--ink-soft);text-decoration:none;padding:7px 16px;border:1.5px solid var(--border);border-radius:var(--r-full);transition:all .15s;" onmouseover="this.style.borderColor='var(--terracotta)';this.style.color='var(--terracotta)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--ink-soft)'">Sign In</a>`;
    } else if (user.role === 'customer') {
      navRight.innerHTML = `
        <a href="/profile" style="display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;color:var(--ink-soft);text-decoration:none;">
          <span style="width:30px;height:30px;border-radius:50%;background:var(--terracotta-pale);border:1.5px solid var(--terracotta);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--terracotta);">${user.name.charAt(0).toUpperCase()}</span>
        </a>`;
    } else if (user.role === 'seller') {
      navRight.innerHTML = `<a href="/seller" style="font-size:13px;font-weight:600;color:var(--terracotta);text-decoration:none;">My Shop →</a>`;
    }
  }
};
