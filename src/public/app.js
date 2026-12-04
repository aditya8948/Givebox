const API = '/api/v1';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function saveAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/index.html';
}

function requireAuth() {
  if (!getToken() || !getUser()) {
    window.location.href = '/index.html';
    return false;
  }
  return true;
}

function showNotice(text, type = 'ok') {
  const el = document.getElementById('notice');
  if (!el) return;
  el.textContent = text;
  el.className = `notice ${type}`;
  el.style.display = 'block';
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function statusTagClass(status) {
  if (status === 'approved' || status === 'success' || status === 'completed') return 'tag tag-green';
  if (status === 'pending' || status === 'active') return 'tag tag-amber';
  if (status === 'rejected' || status === 'failed') return 'tag tag-red';
  return 'tag';
}

function formatINR(amount) {
  return `INR ${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && path !== '/auth/login' && path !== '/auth/register') {
    logout();
    throw new Error('Session expired. Please log in again.');
  }

  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }
  return data;
}

function renderHeader() {
  const header = document.getElementById('appHeader');
  if (!header) return;
  header.className = 'topbar';

  const user = getUser();
  const current = window.location.pathname;
  const active = (p) => (current === p ? 'active' : '');

  const adminLink = user && user.role === 'admin'
    ? `<a href="/admin.html" class="${active('/admin.html')}">Admin</a>`
    : '';

  header.innerHTML = `
    <div class="topbar-inner">
      <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap;">
        <a href="/home.html" class="brand">
          <span class="brand-mark">G</span>
          <span>GiveBox</span>
        </a>
        <nav>
          <a href="/home.html" class="${active('/home.html')}">Charities</a>
          <a href="/charity.html" class="${active('/charity.html')}">Charity &amp; Projects</a>
          <a href="/profile.html" class="${active('/profile.html')}">Profile</a>
          ${adminLink}
        </nav>
      </div>
      <div class="nav-right">
        ${user
          ? `<span class="muted">${esc(user.full_name)}</span>
             <span class="tag tag-teal">${esc(user.role)}</span>
             <button class="btn-light btn-sm" onclick="logout()">Logout</button>`
          : '<a href="/index.html">Login</a>'}
      </div>
    </div>
  `;
}
