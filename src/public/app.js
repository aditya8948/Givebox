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
  const user = getUser();

  let adminLink = '';
  if (user && user.role === 'admin') {
    adminLink = '<a href="/admin.html">Admin</a>';
  }

  header.innerHTML = `
    <nav>
      <strong>GiveBox</strong> &nbsp;
      <a href="/home.html">Home</a>
      <a href="/charity.html">Charity &amp; Projects</a>
      <a href="/profile.html">Profile</a>
      ${adminLink}
    </nav>
    <div>
      ${user
        ? `<span class="muted">${esc(user.full_name)} (${esc(user.role)})</span> &nbsp; <button class="btn-light" onclick="logout()">Logout</button>`
        : '<a href="/index.html">Login / Register</a>'}
    </div>
  `;
}
