const login = /** @type {HTMLFormElement} */ (document.getElementById('login'));
const leads = /** @type {HTMLElement} */ (document.getElementById('leads'));
const status = document.querySelector('#status');
const tbody = document.querySelector('tbody');
const previous = /** @type {HTMLButtonElement} */ (document.getElementById('previous'));
const next = /** @type {HTMLButtonElement} */ (document.getElementById('next'));
let offset = 0;
let generation = 0;
let lockTimer;

function lock(message = '') {
  generation++;
  clearTimeout(lockTimer);
  login.hidden = false;
  leads.hidden = true;
  tbody.replaceChildren();
  status.textContent = message;
}
async function load() {
  const current = ++generation;
  try {
    const response = await fetch('/api/admin/leads?offset=' + offset, { cache: 'no-store' });
    if (current !== generation) return;
    if (response.status === 401) {
      lock('Sign in to view consultation requests.');
      return;
    }
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (current !== generation) return;
    tbody.replaceChildren();
    for (const row of data.rows) {
      const tr = document.createElement('tr');
      for (const key of ['name', 'email', 'size', 'date', 'handoff', 'created', 'id']) {
        const td = document.createElement('td');
        td.textContent = row[key] || '—';
        tr.append(td);
      }
      tbody.append(tr);
    }
    login.hidden = true;
    leads.hidden = false;
    previous.disabled = offset === 0;
    next.disabled = !data.more;
    status.textContent = data.rows.length ? `Showing ${offset + 1}–${offset + data.rows.length}` : 'No consultation requests.';
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => lock('Session timed out. Sign in again.'), 14 * 60 * 1000);
  } catch {
    if (current === generation) lock('Unable to load requests. Sign in or try again.');
  }
}
login.addEventListener('submit', async event => {
  event.preventDefault();
  const button = login.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(login))),
    });
    if (!response.ok) {
      status.textContent = response.status === 429 ? 'Too many attempts. Try again later.' : 'Sign in failed.';
      return;
    }
    offset = 0;
    await load();
  } catch {
    status.textContent = 'Unable to sign in.';
  } finally {
    login.reset();
    button.disabled = false;
  }
});
document.getElementById('refresh').onclick = () => load();
previous.onclick = () => { offset = Math.max(0, offset - 100); load(); };
next.onclick = () => { offset += 100; load(); };
document.getElementById('logout').onclick = async () => {
  lock('Signing out…');
  try {
    const response = await fetch('/api/admin/logout', { method: 'POST' });
    if (!response.ok && response.status !== 401) throw new Error();
    lock('Signed out.');
  } catch {
    lock('Sign out could not be confirmed. Close this browser or try signing in again.');
  }
};
window.addEventListener('pagehide', () => lock());
window.addEventListener('pageshow', event => { if (event.persisted) load(); });
load();
