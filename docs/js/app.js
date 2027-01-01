// MONO — main application
import * as L from './logic.js?v=2';
import { exportWorkbook } from './excel.js?v=2';
import * as GR from './growth.js?v=2';

const VERSION = '1.1.0';
const CFG_KEY = 'mono.config.v1', THEME_KEY = 'mono.theme', CHAT_KEY = 'mono.chat.v1';
const SUPABASE_URLS = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm', 'https://esm.sh/@supabase/supabase-js@2.45.4'];
const AI_FUNCTION = 'mono-ai';
const esc = L.escapeHtml;
const $ = (s, r = document) => r.querySelector(s);
const root = () => document.getElementById('root');

let sb = null;
const now = new Date();
const S = {
  user: null, profile: null, categories: [], cards: [], transactions: [], payments: [], goals: [], milestones: [], goalLogs: [], tasks: [], completions: [],
  page: 'overview', year: now.getFullYear(), month: now.getMonth(),
  filters: { category: '', type: '', payment: '', q: '' }, goalFilter: 'all', taskTab: 'daily', moneyView: 'list',
  chat: [], pending: {}, busy: false, aiMode: 'unknown', aiNote: '', loaded: false,
};
const TABLES = { categories: 'categories', cards: 'credit_cards', transactions: 'transactions', payments: 'card_payments', goals: 'goals', milestones: 'goal_milestones', goalLogs: 'goal_logs', tasks: 'tasks', completions: 'task_completions' };
const today = () => L.startOfDay(new Date());
const todayISO = () => L.toISO(new Date());
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ---------- icons ----------
const P = {
  overview: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  money: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M7 3h10"/><circle cx="16" cy="15" r="1.5"/>',
  ai: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  tasks: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/>',
  growth: '<path d="M12 21v-9"/><path d="M12 12c0-4.4 3.1-7.5 8-7.5 0 4.9-3.1 8-8 7.5z"/><path d="M12 14.5c0-3.3-2.4-5.8-7-5.8 0 3.9 2.4 6.2 7 5.8z"/>',
  cards: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  reports: '<path d="M4 20V4m0 16h17M8 15l4-4 3 2 5-7"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  up: '<path d="M7 17 17 7M9 7h8v8"/>', down: '<path d="M7 7l10 10M17 9v8H9"/>', wallet: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4z"/><path d="M4 7V5a1 1 0 0 1 1-1h11v3M16 13.5h.01"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>', more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
};
const icon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const PAGES = [
  ['overview', 'Overview', 'overview'], ['money', 'Money', 'money'], ['assistant', 'Ask Mono', 'ai'], ['goals', 'Goals & rewards', 'goals'],
  ['tasks', 'Tasks & habits', 'tasks'], ['growth', 'Growth', 'growth'], ['cards', 'Credit cards', 'cards'], ['reports', 'Reports & Excel', 'reports'], ['settings', 'Settings', 'settings'],
];

// ---------- small UI helpers ----------
let toastTimer;
function toast(msg, err = false) {
  const t = document.getElementById('toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast' + (err ? ' err' : ''); }, err ? 5000 : 2800);
}
function friendlyError(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e || 'Something went wrong');
  if (e && e.code === '23505') return 'That name already exists.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Network problem — check your internet connection.';
  if (/JWT|session|not authenticated/i.test(m)) return 'Your session expired. Please sign in again.';
  if (/relation .* does not exist|schema cache/i.test(m)) return 'Database tables are missing. Run supabase/schema.sql in the Supabase SQL editor.';
  return m;
}
function openModal(title, body, wide = false) {
  const d = document.getElementById('modal');
  d.className = 'modal' + (wide ? ' wide' : '');
  d.innerHTML = `<div class="modal-head"><h3 id="modal-title">${esc(title)}</h3><button class="mini" data-act="modal-close" aria-label="Close">${icon('x')}</button></div><div class="modal-body">${body}</div>`;
  if (!d.open) d.showModal();
  const f = d.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea'); if (f && window.innerWidth > 700) f.focus();
}
function closeModal() { const d = document.getElementById('modal'); if (d.open) d.close(); }
function setBusy(form, busy) { form.querySelectorAll('button').forEach(b => { b.disabled = busy; }); }
function formData(form) { const o = {}; new FormData(form).forEach((v, k) => { o[k] = typeof v === 'string' ? v.trim() : v; }); return o; }
function formError(form, msg) { const e = form.querySelector('.form-error'); if (e) e.textContent = msg || ''; else if (msg) toast(msg, true); }
const opt = (v, label, sel) => `<option value="${esc(v)}"${String(sel) === String(v) ? ' selected' : ''}>${esc(label)}</option>`;
const catById = id => S.categories.find(c => c.id === id);
const cardById = id => S.cards.find(c => c.id === id);
const periodLabel = () => `${L.MONTHS[S.month]} ${S.year}`;
const firstName = () => (S.profile?.display_name || (S.user?.email || '').split('@')[0] || 'there').split(/[ ._]/)[0].replace(/^./, c => c.toUpperCase());

// ---------- theme ----------
function applyTheme() {
  const t = localStorage.getItem(THEME_KEY) || 'system';
  const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

// ---------- config ----------
function getConfig() { try { const c = JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); return c && c.url && c.key ? c : null; } catch { return null; } }
function saveConfig(url, key) { localStorage.setItem(CFG_KEY, JSON.stringify({ url, key })); }
function readSetupHash() {
  const m = /[#&]setup=([^&]+)/.exec(location.hash); if (!m) return;
  try {
    const c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]).replace(/-/g, '+').replace(/_/g, '/')))));
    if (c.url && c.key) saveConfig(c.url, c.key);
  } catch { /* ignore bad link */ }
  history.replaceState(null, '', location.pathname + location.search);
}
function setupLink() {
  const c = getConfig(); if (!c) return '';
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${location.origin}${location.pathname}#setup=${b}`;
}
function validUrl(u) { try { const x = new URL(u); return x.protocol === 'https:' || x.hostname === 'localhost' || x.hostname === '127.0.0.1'; } catch { return false; } }

async function loadSupabase() {
  let lastErr;
  for (const u of SUPABASE_URLS) { try { const mod = await import(u); if (mod.createClient) return mod; } catch (e) { lastErr = e; } }
  throw new Error('Could not load the Supabase library. Check your internet connection and refresh. ' + (lastErr?.message || ''));
}

// ---------- data layer ----------
async function fetchAll(table) {
  const out = []; const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await sb.from(table).select('*').order('created_at', { ascending: true }).range(from, from + size - 1);
    if (error) throw error;
    out.push(...(data || [])); if (!data || data.length < size) break;
  }
  return out;
}
const numify = (rows, keys) => rows.map(r => { const x = { ...r }; for (const k of keys) if (x[k] !== null && x[k] !== undefined) x[k] = Number(x[k]); return x; });
function cleanRow(key, r) {
  if (key === 'transactions' || key === 'payments' || key === 'goalLogs') return numify([r], ['amount'])[0];
  if (key === 'categories') return { ...numify([r], ['monthly_budget'])[0], keywords: Array.isArray(r.keywords) ? r.keywords : [] };
  if (key === 'cards') return numify([r], ['credit_limit'])[0];
  if (key === 'goals') return numify([r], ['target'])[0];
  return r;
}
async function loadAll() {
  const keys = Object.keys(TABLES);
  const results = await Promise.all(keys.map(k => fetchAll(TABLES[k])));
  keys.forEach((k, i) => { S[k] = results[i].map(r => cleanRow(k, r)); });
  const { data: prof, error: pe } = await sb.from('profiles').select('*').maybeSingle();
  if (pe) throw pe;
  S.profile = prof ? numify([prof], ['monthly_salary'])[0] : null;
  if (!S.categories.length) {
    const rows = L.DEFAULT_CATEGORIES.map(c => ({ name: c.name, kind: c.kind, color: c.color, icon: c.icon, keywords: c.keywords }));
    const { data, error } = await sb.from('categories').insert(rows).select();
    if (error) throw error;
    S.categories = (data || []).map(r => cleanRow('categories', r));
  }
  try { const g = await GR.loadGrowth(); if (g.firstRun) await seedTasks(); }
  catch (e) { console.error(e); GR.G.error = 'Could not load growth data: ' + friendlyError(e); }
  S.loaded = true;
}
// Monthly tasks requested on 1 Jan 2027 — added once, when the Growth tables are first set up
const SEED_MONTHLY_TASKS = ['Clean the bike', 'Lubricate the moving parts'];
async function seedTasks() {
  for (const title of SEED_MONTHLY_TASKS) if (!S.tasks.some(t => L.norm(t.title) === L.norm(title))) await dbInsert('tasks', { title, frequency: 'monthly' });
}
async function dbInsert(key, row) {
  const { data, error } = await sb.from(TABLES[key]).insert(row).select().single();
  if (error) throw error; const r = cleanRow(key, data); S[key].push(r); return r;
}
async function dbUpdate(key, id, patch) {
  const { data, error } = await sb.from(TABLES[key]).update(patch).eq('id', id).select().single();
  if (error) throw error; const r = cleanRow(key, data); const i = S[key].findIndex(x => x.id === id); if (i >= 0) S[key][i] = r; else S[key].push(r); return r;
}
async function dbDelete(key, id) {
  const { error } = await sb.from(TABLES[key]).delete().eq('id', id);
  if (error) throw error; S[key] = S[key].filter(x => x.id !== id);
}
async function saveProfile(patch) {
  const row = { ...(S.profile || {}), ...patch, user_id: S.user.id, updated_at: new Date().toISOString() };
  const { data, error } = await sb.from('profiles').upsert(row).select().single();
  if (error) throw error; S.profile = numify([data], ['monthly_salary'])[0]; return S.profile;
}
// referential clean-ups kept in memory after deletes (DB handles them via FK rules)
function afterDelete(key, id) {
  if (key === 'categories') S.transactions.forEach(t => { if (t.category_id === id) t.category_id = null; });
  if (key === 'cards') { S.transactions.forEach(t => { if (t.card_id === id) t.card_id = null; }); S.payments = S.payments.filter(p => p.card_id !== id); }
  if (key === 'goals') { S.milestones = S.milestones.filter(m => m.goal_id !== id); S.goalLogs = S.goalLogs.filter(l => l.goal_id !== id); S.goals.forEach(g => { if (g.parent_goal_id === id) g.parent_goal_id = null; }); }
  if (key === 'tasks') { S.completions = S.completions.filter(c => c.task_id !== id); S.goals.forEach(g => { if (g.linked_task_id === id) g.linked_task_id = null; }); }
}
async function removeRow(key, id) { await dbDelete(key, id); afterDelete(key, id); }

// ---------- auth & setup screens ----------
function authArt() {
  return `<section class="auth-art"><div class="brand"><div class="brandmark">m</div><div>mono<small>MONEY · MOMENTUM</small></div></div>
    <div class="orbit"><i></i></div>
    <div><h1>Your money, your goals — <em>in one calm place.</em></h1><p>Log an expense by simply saying it. Watch your savings, goals and habits take shape, month after month.</p></div>
    <div class="feature-row"><span>✦ AI chat</span><span>◎ Goals & rewards</span><span>▤ Monthly dashboards</span><span>⇩ Excel export</span></div></section>`;
}
function renderSetup(msg = '') {
  root().innerHTML = `<div class="auth">${authArt()}<section class="auth-form"><form class="auth-card" data-form="setup" autocomplete="off">
    <p class="eyebrow">One-time setup</p><h2>Connect your database</h2><p class="sub">Paste two values from your Supabase project. They are stored only on this device.</p>
    <ol class="steps"><li>Supabase → Project Settings → API (or Data API).</li><li>Copy the <b>Project URL</b> and the <b>anon / publishable</b> key.</li><li>Never paste the <b>service_role / secret</b> key here.</li></ol>
    <div class="field"><label for="su">PROJECT URL</label><input class="input" id="su" name="url" placeholder="https://abcdefgh.supabase.co" required></div>
    <div class="field"><label for="sk">ANON / PUBLISHABLE KEY</label><input class="input" id="sk" name="key" placeholder="eyJhbGciOi… or sb_publishable_…" required></div>
    <div class="form-error">${esc(msg)}</div><button class="btn primary block">Save & continue</button></form></section></div>`;
}
function renderLogin(msg = '') {
  root().innerHTML = `<div class="auth">${authArt()}<section class="auth-form"><form class="auth-card" data-form="login">
    <p class="eyebrow">Welcome back</p><h2>Sign in to MONO</h2><p class="sub">Use the email and password you created in Supabase → Authentication → Users.</p>
    <div class="field"><label for="le">EMAIL</label><input class="input" id="le" name="email" type="email" autocomplete="username" required></div>
    <div class="field"><label for="lp">PASSWORD</label><input class="input" id="lp" name="password" type="password" autocomplete="current-password" required></div>
    <div class="form-error">${esc(msg)}</div><button class="btn primary block">Sign in</button>
    <p class="sub" style="margin-top:18px;font-size:12px">Wrong project? <a href="#" data-act="reset-config">Change database connection</a></p></form></section></div>`;
}

// ---------- shell ----------
function renderShell() {
  const email = S.user?.email || '';
  root().innerHTML = `<div class="app">
    <aside class="side" id="side">
      <div class="brand"><div class="brandmark">m</div><div>mono<small>MONEY · MOMENTUM</small></div></div>
      <div><p class="nav-label">Workspace</p><nav class="nav" id="nav">${PAGES.map(([id, label, ic]) => `<button data-nav="${id}">${icon(ic)}<span>${label}</span>${id === 'assistant' ? '<span class="badge">AI</span>' : ''}</button>`).join('')}</nav></div>
      <div class="side-card"><div class="orb">✦</div><strong>Just say it.</strong>“Spent 350 on Swiggy with HDFC card” — Mono files it for you.<button data-nav="assistant">Ask Mono ✦</button></div>
      <div class="side-user"><div class="avatar">${esc((firstName()[0] || 'M').toUpperCase())}</div><div class="who"><b>${esc(firstName())}</b><span>${esc(email)}</span></div><button class="mini" data-act="sign-out" title="Sign out" aria-label="Sign out">${icon('logout')}</button></div>
    </aside>
    <div class="overlay" id="overlay" data-act="close-drawer"></div>
    <main class="main">
      <div class="topbar">
        <div style="display:flex;align-items:center;gap:10px"><button class="iconbtn menu-btn" data-act="open-drawer" aria-label="Open menu">${icon('menu')}</button><span class="crumb">Workspace / <b id="crumb"></b></span></div>
        <div class="top-actions">
          <div class="period" id="period"><button data-act="prev-month" aria-label="Previous month">${icon('left')}</button><span class="label" id="period-label"></span><button data-act="next-month" aria-label="Next month">${icon('right')}</button><button class="today" data-act="this-month">Today</button></div>
          <button class="iconbtn" data-act="tx-add" title="Add transaction" aria-label="Add transaction">${icon('plus')}</button>
        </div>
      </div>
      <div id="view"></div>
    </main>
    <nav class="bottom-nav" id="bottom-nav">
      <button data-nav="overview">${icon('overview')}Home</button><button data-nav="money">${icon('money')}Money</button>
      <button class="ask" data-nav="assistant">${icon('ai')}Ask</button><button data-nav="goals">${icon('goals')}Goals</button><button data-act="open-drawer">${icon('more')}More</button>
    </nav></div>`;
}
function render() {
  if (!document.getElementById('view')) return;
  document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === S.page && !b.classList.contains('ask')));
  document.querySelectorAll('.bottom-nav .ask').forEach(b => b.classList.toggle('active', S.page === 'assistant'));
  const page = PAGES.find(p => p[0] === S.page); document.getElementById('crumb').textContent = page ? page[1] : '';
  document.getElementById('period-label').textContent = S.page === 'reports' ? `Year ${S.year}` : periodLabel();
  document.getElementById('period').style.visibility = S.page === 'growth' || S.page === 'assistant' ? 'hidden' : '';
  const view = document.getElementById('view');
  const fn = { overview: pageOverview, money: pageMoney, assistant: pageAssistant, goals: pageGoals, tasks: pageTasks, growth: GR.pageGrowth, cards: pageCards, reports: pageReports, settings: pageSettings }[S.page] || pageOverview;
  try { view.innerHTML = fn(); } catch (e) { console.error(e); view.innerHTML = `<div class="card pad"><div class="empty"><span class="big">⚠️</span>Something went wrong rendering this page.<br><small>${esc(e.message)}</small></div></div>`; }
  if (S.page === 'assistant') { const m = document.getElementById('msgs'); if (m) m.scrollTop = m.scrollHeight; }
}
function go(page) {
  S.page = page; closeDrawer(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'assistant' && window.innerWidth > 700) setTimeout(() => document.getElementById('chat-input')?.focus(), 50);
}
function openDrawer() { $('#side')?.classList.add('open'); $('#overlay')?.classList.add('open'); }
function closeDrawer() { $('#side')?.classList.remove('open'); $('#overlay')?.classList.remove('open'); }

// ---------- shared widgets ----------
function metric(tone, ic, k, v, f) { return `<div class="card metric tone-${tone}"><div class="ico">${icon(ic)}</div><div class="k">${k}</div><div class="v" title="${esc(v)}">${v}</div><div class="f">${f}</div></div>`; }
function delta(cur, prev, goodWhenUp = true) {
  const p = L.pctChange(cur, prev); if (p === null) return 'No data for last month';
  const up = p >= 0; const good = up === goodWhenUp;
  return `<span class="${good ? 'up' : 'down'}">${up ? '↑' : '↓'} ${Math.abs(p).toFixed(1)}%</span> vs last month`;
}
function txRow(t, actions = true) {
  const c = catById(t.category_id); const card = cardById(t.card_id);
  return `<div class="row"><div class="ic" style="background:${c ? c.color + '22' : 'var(--surface-3)'}">${esc(c?.icon || (t.type === 'income' ? '↗' : '◈'))}</div>
    <div class="main-t"><b>${esc(t.description || (t.type === 'income' ? 'Income' : 'Expense'))}</b><small>${esc(c?.name || 'Uncategorised')} · ${esc(t.payment_method)}${card ? ' · ' + esc(card.name) : ''}${t.source === 'chat' ? ' · ✦' : ''}</small></div>
    <div class="amt ${t.type === 'income' ? 'income' : ''}">${t.type === 'income' ? '+' : '−'}${L.inr(t.amount)}<small>${L.prettyDate(t.txn_date, false)}</small></div>
    ${actions ? `<div class="row-actions"><button class="mini" data-act="tx-edit" data-id="${t.id}" aria-label="Edit">${icon('edit')}</button><button class="mini" data-act="tx-del" data-id="${t.id}" aria-label="Delete">${icon('trash')}</button></div>` : ''}</div>`;
}
function donut(cats, total) {
  if (!cats.length) return `<div class="empty"><span class="big">🫙</span>No expenses in ${esc(periodLabel())} yet.</div>`;
  let acc = 0; const stops = cats.map(c => { const a = acc; acc += c.pct; return `${c.color} ${a.toFixed(2)}% ${acc.toFixed(2)}%`; }).join(',');
  const top = cats.slice(0, 6); const rest = cats.slice(6);
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops})"><div class="c"><b>${L.inrShort(total)}</b><small>spent</small></div></div>
    <div class="legend">${top.map(c => `<button data-act="drill-cat" data-id="${c.id || ''}" title="See ${esc(c.name)} transactions"><span><i class="dot" style="background:${c.color}"></i>${esc(c.name)}</span><b>${c.pct.toFixed(0)}%</b></button>`).join('')}
    ${rest.length ? `<button data-nav="money"><span><i class="dot" style="background:var(--line)"></i>+${rest.length} more</span><b>${rest.reduce((s, c) => s + c.pct, 0).toFixed(0)}%</b></button>` : ''}</div></div>`;
}
function cashflow(year) {
  const ser = L.monthlySeries(S.transactions, year); const peak = Math.max(0, ...ser.map(t => Math.max(t.income, t.expense))); const max = Math.max(1, peak);
  return `<div class="legend-row"><span><i class="dot" style="background:#BDE9DC"></i>Income</span><span><i class="dot" style="background:#2A4256"></i>Expenses</span><span style="margin-left:auto">Peak ${L.inrShort(peak)}</span></div>
    <div class="bars">${ser.map((t, i) => `<button class="bar-col ${i === S.month && year === S.year ? 'sel' : ''}" data-act="pick-month" data-m="${i}" title="${L.MONTHS[i]}: income ${L.inr(t.income)}, expenses ${L.inr(t.expense)}" aria-label="${L.MONTHS[i]}"><i class="in" style="height:${(t.income / max * 100).toFixed(1)}%"></i><i class="out" style="height:${(t.expense / max * 100).toFixed(1)}%"></i></button>`).join('')}</div>
    <div class="bar-labels">${L.MONTHS_SHORT.map((m, i) => `<span class="${i === S.month ? 'sel' : ''}">${m}</span>`).join('')}</div>`;
}
function budgets(monthTx) {
  const rows = S.categories.filter(c => c.kind === 'expense' && c.monthly_budget > 0).map(c => {
    const spent = L.totals(monthTx.filter(t => t.category_id === c.id)).expense; const pct = spent / c.monthly_budget * 100;
    return { c, spent, pct };
  }).sort((a, b) => b.pct - a.pct);
  if (!rows.length) return `<div class="empty" style="padding:18px">No budgets yet. Set one in <a href="#" data-nav="settings">Settings</a> or tell Mono: “set budget for Food & dining to 8000”.</div>`;
  return rows.map(({ c, spent, pct }) => `<div class="budget-row"><div class="top"><b>${esc(c.icon || '')} ${esc(c.name)}</b><span>${L.inr(spent)} / ${L.inr(c.monthly_budget)}</span></div><div class="track"><span class="${pct > 100 ? 'bad' : pct > 80 ? 'warn' : ''}" style="width:${Math.min(100, pct).toFixed(1)}%"></span></div></div>`).join('');
}
const gctx = () => ({ transactions: S.transactions, goals: S.goals, goalLogs: S.goalLogs, milestones: S.milestones, completions: S.completions });

// ---------- Overview ----------
function pageOverview() {
  const monthTx = L.inMonth(S.transactions, S.year, S.month); const t = L.totals(monthTx);
  const pd = new Date(S.year, S.month - 1, 1); const pt = L.totals(L.inMonth(S.transactions, pd.getFullYear(), pd.getMonth()));
  const cats = L.byCategory(monthTx, S.categories);
  const h = new Date().getHours(); const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const isCurrent = S.year === now.getFullYear() && S.month === new Date().getMonth();
  const salaryCat = L.findByName(S.categories.filter(c => c.kind === 'income'), 'Salary');
  const salaryMissing = isCurrent && S.profile?.monthly_salary > 0 && !monthTx.some(x => x.type === 'income' && (salaryCat ? x.category_id === salaryCat.id : /salary/i.test(x.description)));
  const activeGoals = S.goals.filter(g => g.year === S.year && (g.period === 'yearly' || g.month === S.month + 1)).map(g => ({ g, p: L.goalProgress(g, gctx(), today()) })).slice(0, 3);
  const dueTasks = S.tasks.filter(x => x.frequency === 'daily' || (x.frequency === 'monthly') || (x.frequency === 'once' && !L.isTaskDone(x, S.completions, today())));
  const doneCount = dueTasks.filter(x => L.isTaskDone(x, S.completions, today())).length;
  const recent = [...monthTx].sort((a, b) => b.txn_date.localeCompare(a.txn_date) || String(b.created_at).localeCompare(String(a.created_at))).slice(0, 6);
  return `<div class="heading"><div><p class="eyebrow">${esc(periodLabel())} · your command center</p><h1>${greet}, ${esc(firstName())}.</h1><p>${t.count ? `You've saved <b>${L.inr(t.net)}</b> so far this month.` : 'A calm start. Log your first entry to bring this month to life.'}</p></div>
    <div class="actions"><button class="btn" data-act="tx-add" data-type="income">${icon('up')} Add income</button><button class="btn dark" data-act="tx-add">${icon('plus')} Add expense</button></div></div>
    ${salaryMissing ? `<div class="banner"><span>💼</span><div class="grow"><b>Salary not recorded yet.</b> Your monthly salary is ${L.inr(S.profile.monthly_salary)}.</div><button class="btn sm primary" data-act="salary-quick">Record ${L.inrShort(S.profile.monthly_salary)}</button></div>` : ''}
    <div class="grid metrics">
      ${metric('teal', 'up', 'Income', L.inr(t.income), delta(t.income, pt.income, true))}
      ${metric('coral', 'down', 'Spent', L.inr(t.expense), delta(t.expense, pt.expense, false))}
      ${metric('blue', 'wallet', 'Balance', L.inr(t.net), `Credit card spend ${L.inr(t.credit)}`)}
      ${metric('gold', 'percent', 'Savings rate', t.rate === null ? '—' : t.rate.toFixed(1) + '%', t.rate === null ? 'Add income to calculate' : t.rate >= 30 ? '<span class="up">● Healthy</span> keep it up' : t.rate >= 0 ? '<span style="color:var(--warn);font-weight:800">● Fair</span> room to grow' : '<span class="down">● Overspent</span> this month')}
    </div>
    <div class="grid cols-main">
      <div class="card"><div class="card-head"><div><h2>Cash flow · ${S.year}</h2><p>Tap a month to drill in</p></div><button class="btn sm" data-nav="reports">Year view ${icon('right')}</button></div><div class="card-body">${cashflow(S.year)}</div></div>
      <div class="card"><div class="card-head"><div><h2>Where it goes</h2><p>Tap a category to see its transactions</p></div></div><div class="card-body">${donut(cats, t.expense)}</div></div>
    </div>
    <div class="grid cols-main">
      <div class="card"><div class="card-head"><div><h2>Recent activity</h2><p>${t.count} transaction${t.count === 1 ? '' : 's'} in ${esc(L.MONTHS[S.month])}</p></div><button class="btn sm" data-nav="money">View all ${icon('right')}</button></div>
        <div class="card-body" style="padding-top:6px"><div class="list">${recent.length ? recent.map(x => txRow(x, false)).join('') : `<div class="empty"><span class="big">✦</span>Nothing here yet. Try telling Mono<br>“spent 250 on coffee”.</div>`}</div></div></div>
      <div class="grid" style="gap:16px">
        <div class="card"><div class="card-head"><div><h2>Goals in motion</h2><p>Actual vs expected by today</p></div><button class="btn sm" data-nav="goals">All ${icon('right')}</button></div><div class="card-body">
          ${activeGoals.length ? activeGoals.map(({ g, p }) => `<div class="budget-row"><div class="top"><b>${esc(g.title)}</b><span class="pill ${p.tone}">${p.status}</span></div><div class="track"><span class="${p.tone === 'warn' ? 'warn' : p.tone === 'bad' ? 'bad' : ''}" style="width:${p.bar.toFixed(1)}%"></span><i class="exp" style="left:${Math.min(100, p.expected).toFixed(1)}%"></i></div><div class="top" style="margin:7px 0 0"><span>${L.fmtGoalValue(g, p.current)} of ${L.fmtGoalValue(g, p.target)}</span><span>${p.pct.toFixed(0)}%</span></div></div>`).join('') : `<div class="empty" style="padding:14px">No goals yet. <a href="#" data-act="goal-add">Create one</a></div>`}
        </div></div>
        <div class="card"><div class="card-head"><div><h2>Budgets</h2><p>${esc(L.MONTHS[S.month])} spend vs limits</p></div></div><div class="card-body">${budgets(monthTx)}</div></div>
        ${GR.overviewCard()}
        <div class="card"><div class="card-head"><div><h2>Today's focus</h2><p>${doneCount} of ${dueTasks.length} done</p></div><button class="btn sm" data-nav="tasks">Open ${icon('right')}</button></div><div class="card-body" style="padding-top:8px">
          ${dueTasks.slice(0, 4).map(taskRow).join('') || `<div class="empty" style="padding:14px">No tasks. <a href="#" data-nav="tasks">Add one</a></div>`}</div></div>
      </div>
    </div>`;
}

// ---------- Money ----------
function pageMoney() {
  const f = S.filters; const monthTx = L.inMonth(S.transactions, S.year, S.month); const t = L.totals(monthTx);
  let list = monthTx;
  if (f.category === '__none') list = list.filter(x => !x.category_id); else if (f.category) list = list.filter(x => x.category_id === f.category);
  if (f.type) list = list.filter(x => x.type === f.type);
  if (f.payment) list = list.filter(x => x.payment_method === f.payment);
  if (f.q) { const q = L.norm(f.q); list = list.filter(x => L.norm(`${x.description} ${x.notes || ''} ${catById(x.category_id)?.name || ''}`).includes(q)); }
  list = [...list].sort((a, b) => b.txn_date.localeCompare(a.txn_date) || String(b.created_at).localeCompare(String(a.created_at)));
  const groups = []; for (const x of list) { const g = groups[groups.length - 1]; if (g && g.d === x.txn_date) g.items.push(x); else groups.push({ d: x.txn_date, items: [x] }); }
  const daily = L.dailySeries(S.transactions, S.year, S.month); const dmax = Math.max(1, ...daily);
  const isCur = S.year === now.getFullYear() && S.month === new Date().getMonth(); const tday = new Date().getDate();
  const cats = L.byCategory(monthTx, S.categories); const ft = L.totals(list);
  const filtered = f.category || f.type || f.payment || f.q;
  return `<div class="heading"><div><p class="eyebrow">Money · ${esc(periodLabel())}</p><h1>Every rupee, accounted for.</h1><p>Filter, drill down, edit — or just tell Mono.</p></div>
    <div class="actions"><button class="btn" data-act="tx-add" data-type="income">${icon('up')} Income</button><button class="btn primary" data-act="tx-add">${icon('plus')} Expense</button></div></div>
    <div class="grid metrics">
      ${metric('teal', 'up', 'Income', L.inr(t.income), `${monthTx.filter(x => x.type === 'income').length} entries`)}
      ${metric('coral', 'down', 'Expenses', L.inr(t.expense), `${monthTx.filter(x => x.type === 'expense').length} entries`)}
      ${metric('blue', 'cards', 'Credit card', L.inr(t.credit), `${t.expense ? (t.credit / t.expense * 100).toFixed(0) : 0}% of spending`)}
      ${metric('gold', 'wallet', 'Avg / day', L.inr(t.expense / (isCur ? tday : daily.length)), `${isCur ? tday : daily.length} days`)}
    </div>
    <div class="grid cols-main">
      <div class="card"><div class="card-head"><div><h2>Transactions</h2><p>${filtered ? `${list.length} match · ${L.inr(ft.expense)} spent · ${L.inr(ft.income)} income` : `${list.length} this month`}</p></div>${filtered ? `<button class="btn sm soft" data-act="clear-filters">Clear filters</button>` : ''}</div>
        <div class="card-body"><div class="filters">
          <input class="input search" data-filter="q" placeholder="Search…" value="${esc(f.q)}" aria-label="Search transactions">
          <select class="input" data-filter="category" aria-label="Category"><option value="">All categories</option>${S.categories.map(c => opt(c.id, c.name, f.category)).join('')}${opt('__none', 'Uncategorised', f.category)}</select>
          <select class="input" data-filter="type" aria-label="Type">${opt('', 'All types', f.type)}${opt('expense', 'Expenses', f.type)}${opt('income', 'Income', f.type)}</select>
          <select class="input" data-filter="payment" aria-label="Payment">${opt('', 'All payments', f.payment)}${L.PAYMENT_METHODS.map(p => opt(p, p, f.payment)).join('')}</select></div>
          ${groups.length ? groups.map(g => `<div class="day-head"><span>${L.prettyDate(g.d)}</span><span>${L.inr(L.totals(g.items).expense)}</span></div><div class="list">${g.items.map(x => txRow(x)).join('')}</div>`).join('') : `<div class="empty"><span class="big">🔍</span>No transactions match.</div>`}
        </div></div>
      <div class="grid" style="gap:16px">
        <div class="card"><div class="card-head"><div><h2>Daily spending</h2><p>Peak day ${L.inr(dmax > 1 ? dmax : 0)}</p></div></div><div class="card-body"><div class="mini-bars">${daily.map((v, i) => `<i class="${isCur && i + 1 === tday ? 'today' : v === dmax && v > 0 ? 'hi' : ''}" style="height:${(v / dmax * 100).toFixed(1)}%" title="${i + 1} ${L.MONTHS_SHORT[S.month]}: ${L.inr(v)}"></i>`).join('')}</div><div class="bar-labels" style="grid-template-columns:repeat(3,1fr)"><span style="text-align:left">1</span><span>15</span><span style="text-align:right">${daily.length}</span></div></div></div>
        <div class="card"><div class="card-head"><div><h2>By category</h2><p>Tap to filter</p></div></div><div class="card-body">
          ${cats.length ? cats.map(c => `<button class="budget-row" style="width:100%;text-align:left" data-act="filter-cat" data-id="${c.id || '__none'}"><div class="top"><b>${esc(c.icon || '')} ${esc(c.name)}</b><span>${L.inr(c.amount)}${c.budget ? ` / ${L.inrShort(c.budget)}` : ''}</span></div><div class="track"><span style="width:${(c.budget ? Math.min(100, c.amount / c.budget * 100) : c.pct).toFixed(1)}%;background:${c.color}"></span></div></button>`).join('') : '<div class="empty" style="padding:14px">No expenses yet.</div>'}
        </div></div>
      </div>
    </div>`;
}
function txForm(t, type) {
  t = t || {}; const kind = t.type || type || 'expense';
  const cats = S.categories.filter(c => c.kind === kind);
  return `<form data-form="tx"><input type="hidden" name="id" value="${esc(t.id || '')}">
    <div class="seg" style="margin-bottom:16px" role="radiogroup"><button type="button" class="${kind === 'expense' ? 'active' : ''}" data-act="tx-kind" data-kind="expense">Expense</button><button type="button" class="${kind === 'income' ? 'active' : ''}" data-act="tx-kind" data-kind="income">Income</button></div>
    <input type="hidden" name="type" value="${kind}">
    <div class="grid-2"><div class="field"><label>AMOUNT (₹)</label><input class="input" name="amount" inputmode="decimal" value="${t.amount ?? ''}" placeholder="0" required></div>
    <div class="field"><label>DATE</label><input class="input" type="date" name="txn_date" value="${esc(t.txn_date || (S.year === now.getFullYear() && S.month === new Date().getMonth() ? todayISO() : L.toISO(new Date(S.year, S.month, 1))))}" required></div></div>
    <div class="field"><label>DESCRIPTION</label><input class="input" name="description" maxlength="200" value="${esc(t.description || '')}" placeholder="${kind === 'income' ? 'e.g. Salary' : 'e.g. Swiggy dinner'}"></div>
    <div class="grid-2"><div class="field"><label>CATEGORY</label><select class="input" name="category_id"><option value="">Auto-detect</option>${cats.map(c => opt(c.id, `${c.icon || ''} ${c.name}`, t.category_id)).join('')}</select></div>
    <div class="field"><label>PAYMENT</label><select class="input" name="payment_method" data-act-change="pm">${L.PAYMENT_METHODS.map(p => opt(p, p, t.payment_method || (kind === 'income' ? 'Bank transfer' : 'UPI'))).join('')}</select></div></div>
    <div class="field ${(t.payment_method === 'Credit card') ? '' : 'hidden'}" id="card-field"><label>CREDIT CARD</label><select class="input" name="card_id"><option value="">— none —</option>${S.cards.map(c => opt(c.id, c.name, t.card_id)).join('')}</select>${S.cards.length ? '' : '<span class="hint">Add cards on the Credit cards page.</span>'}</div>
    <div class="field"><label>NOTES (OPTIONAL)</label><input class="input" name="notes" maxlength="500" value="${esc(t.notes || '')}"></div>
    <div class="form-error"></div><button class="btn primary block">${t.id ? 'Save changes' : 'Save ' + kind}</button></form>`;
}

// ---------- Assistant ----------
const SUGGESTIONS = ['Lunch 250, uber 180, coffee 90', "What's pending today?", "Mark today's study done", 'Log pull-ups 10 8 8', 'Spent 350 on Swiggy using credit card', 'Salary 85000', 'How much did I spend on food this month?', 'Summary of last month', 'Add yearly goal save 300000 reward Goa trip', 'Add daily task study AI for 2 hours', 'Set budget for Food & dining to 8000', 'Put blinkit under Groceries', 'Undo'];
function msgHtml(m) {
  if (m.role === 'user') return `<div class="msg me">${esc(m.text)}</div>`;
  let extra = '';
  if (m.pid && S.pending[m.pid]) {
    const p = S.pending[m.pid];
    extra = `<div class="confirm">${p.lines.map(l => `<div class="ca"><i>${p.status === 'done' ? '✓' : '•'}</i><span>${esc(l)}</span></div>`).join('')}
      ${p.status === 'pending' ? `<div class="btns"><button class="btn sm primary" data-act="ai-confirm" data-pid="${m.pid}">Confirm</button><button class="btn sm" data-act="ai-cancel" data-pid="${m.pid}">Cancel</button></div>` : ''}
      ${p.status === 'running' ? '<div class="res">Saving…</div>' : ''}${p.result ? `<div class="res">${esc(p.result)}</div>` : ''}${p.status === 'cancelled' ? '<div class="res">Cancelled — nothing was changed.</div>' : ''}</div>`;
  }
  return `<div class="msg ai">${esc(m.text)}${extra}${m.engine ? `<span class="engine">${esc(m.engine)}</span>` : ''}</div>`;
}
function pageAssistant() {
  const mode = S.aiMode === 'ai' ? '<span class="pill ok">● Gemini connected</span>' : S.aiMode === 'rules' ? '<span class="pill warn">● Smart rules mode</span>' : '<span class="pill muted">● Ready</span>';
  const msgs = S.chat.length ? S.chat : [{ role: 'ai', text: `Hi ${firstName()}! I'm Mono ✦\nTell me what you spent, earned or achieved — I'll sort it into the right place. Ask me anything about your money too.` }];
  return `<div class="heading"><div><p class="eyebrow">Your smart companion</p><h1>Just say it naturally.</h1><p>Every change is shown for your confirmation before it's saved.</p></div><div class="actions">${mode}${S.chat.length ? `<button class="btn sm" data-act="chat-clear">Clear chat</button>` : ''}</div></div>
    <div class="chat-layout"><div class="card chat"><div class="chat-head"><div class="ai-orb">✦</div><div><b>Mono</b><small>${S.aiMode === 'rules' && S.aiNote ? esc(S.aiNote) : 'Understands money, goals, tasks and your Growth plan — typos are fine'}</small></div></div>
      <div class="msgs" id="msgs" aria-live="polite">${msgs.map(msgHtml).join('')}${S.busy ? '<div class="msg ai typing"><i></i><i></i><i></i></div>' : ''}</div>
      <form class="composer" data-form="chat"><input class="input" id="chat-input" name="text" maxlength="1000" autocomplete="off" placeholder="e.g. Paid 1200 for groceries at DMart yesterday" ${S.busy ? 'disabled' : ''}><button class="btn primary" ${S.busy ? 'disabled' : ''} aria-label="Send">${icon('send')}</button></form></div>
      <div class="grid" style="gap:16px"><div class="card pad"><h2 style="margin:0 0 6px;font-size:15px">Try saying</h2><p style="color:var(--muted);font-size:12px;margin:0 0 14px">Tap to send</p><div class="chips">${SUGGESTIONS.map(s => `<button data-act="chip" data-text="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
      <div class="card pad" style="font-size:12.5px;line-height:1.7;color:var(--ink-2)"><b style="color:var(--ink)">How it works</b><br>Mono turns your sentence into actions, shows them for confirmation and only then saves. Questions are answered from your own data, calculated on this device — the AI never sees your totals.</div></div></div>`;
}

// ---------- Goals ----------
const GOAL_ICON = { money: '💰', count: '🔢', milestone: '🏁', habit: '🔥' };
function goalCard(g) {
  const p = L.goalProgress(g, gctx(), today());
  const ms = S.milestones.filter(m => m.goal_id === g.id).sort((a, b) => (a.sort - b.sort) || String(a.created_at).localeCompare(String(b.created_at)));
  const task = g.linked_task_id ? S.tasks.find(t => t.id === g.linked_task_id) : null;
  const when = g.period === 'monthly' ? `${L.MONTHS[g.month - 1]} ${g.year}` : `${g.year}`;
  let quick = '';
  if (g.goal_type === 'money' && g.money_source === 'manual') quick = `<button class="btn sm soft" data-act="goal-log" data-id="${g.id}">+ Add amount</button>`;
  else if (g.goal_type === 'money') quick = `<span style="font-size:11px">Auto · from income − expenses</span>`;
  else if (g.goal_type === 'count') quick = `<button class="btn sm soft" data-act="goal-plus" data-id="${g.id}">+1</button><button class="btn sm" data-act="goal-log" data-id="${g.id}">Log…</button>`;
  else if (g.goal_type === 'habit') quick = task ? `<span style="font-size:11px">Linked to “${esc(task.title)}”</span>` : `<button class="btn sm soft" data-act="goal-plus" data-id="${g.id}">+1 day</button>`;
  return `<div class="card goal"><div class="g-top"><div class="g-ic">${GOAL_ICON[g.goal_type]}</div><div style="flex:1;min-width:0"><h3>${esc(g.title)}</h3><div class="meta">${L.GOAL_TYPES[g.goal_type]} · ${g.period === 'monthly' ? 'Monthly' : 'Yearly'} · ${when}${p.daysLeft && p.status !== 'Completed' ? ` · ${p.daysLeft} days left` : ''}</div></div><span class="pill ${p.tone}">${p.status}</span></div>
    <div><div class="nums"><b>${p.pct.toFixed(0)}%</b><span>${L.fmtGoalValue(g, p.current)} / ${L.fmtGoalValue(g, p.target)}</span></div>
    <div class="track" style="margin-top:10px" title="Marker = where you should be today (${p.expected.toFixed(0)}%)"><span class="${p.tone === 'warn' ? 'warn' : p.tone === 'bad' ? 'bad' : ''}" style="width:${p.bar.toFixed(1)}%"></span>${p.status !== 'Completed' && p.status !== 'Upcoming' ? `<i class="exp" style="left:${Math.min(100, p.expected).toFixed(1)}%"></i>` : ''}</div>
    <div class="foot" style="margin-top:8px"><span>Expected today: ${p.expected.toFixed(0)}%</span><div class="ticks">${[25, 50, 75, 100].map(x => `<span class="${p.pct >= x ? 'on' : ''}">${x}</span>`).join('')}</div></div></div>
    ${g.goal_type === 'milestone' ? `<div>${ms.slice(0, 5).map(m => `<label class="ms ${m.done ? 'done' : ''}"><input type="checkbox" data-act="ms-toggle" data-id="${m.id}" ${m.done ? 'checked' : ''}><span>${esc(m.title)}</span></label>`).join('')}${ms.length > 5 ? `<div class="meta">+${ms.length - 5} more in details</div>` : ''}${!ms.length ? '<div class="meta">No milestones yet — open details to add some.</div>' : ''}</div>` : ''}
    ${g.reward ? `<div class="reward ${p.rewardUnlocked ? 'unlocked' : ''}"><span class="ri">${p.rewardUnlocked ? '🎁' : '🔒'}</span><span style="flex:1">${p.rewardUnlocked ? (g.reward_claimed ? 'Reward claimed: ' : 'Unlocked! ') : 'Reward: '}<b>${esc(g.reward)}</b></span>${p.rewardUnlocked && !g.reward_claimed ? `<button class="btn sm primary" data-act="reward-claim" data-id="${g.id}">Claim</button>` : ''}</div>` : ''}
    <div class="foot"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${quick}</div><button class="btn sm ghost" data-act="goal-detail" data-id="${g.id}">Details ${icon('right')}</button></div></div>`;
}
function pageGoals() {
  const f = S.goalFilter; const list = S.goals.filter(g => g.year === S.year && (f === 'all' || g.period === f || (f === 'month' && g.period === 'monthly' && g.month === S.month + 1)));
  const progress = list.map(g => L.goalProgress(g, gctx(), today()));
  const completed = progress.filter(p => p.status === 'Completed').length; const unlocked = progress.filter(p => p.rewardUnlocked).length;
  const avg = progress.length ? progress.reduce((s, p) => s + p.bar, 0) / progress.length : 0;
  const behind = progress.filter(p => p.status === 'Behind').length;
  return `<div class="heading"><div><p class="eyebrow">Goals · ${S.year}</p><h1>Make progress visible.</h1><p>Money goals update automatically. Others move with every log, milestone or habit.</p></div><div class="actions"><button class="btn primary" data-act="goal-add">${icon('plus')} New goal</button></div></div>
    <div class="grid metrics">${metric('teal', 'goals', 'Goals', String(list.length), `${completed} completed`)}${metric('gold', 'ai', 'Rewards unlocked', String(unlocked), `${list.filter(g => g.reward).length} goals have rewards`)}${metric('blue', 'percent', 'Average progress', avg.toFixed(0) + '%', 'Across visible goals')}${metric('coral', 'down', 'Behind pace', String(behind), behind ? 'Needs a little attention' : 'All on track ✦')}</div>
    <div style="margin-bottom:16px"><div class="seg">${[['all', 'All'], ['yearly', 'Yearly'], ['monthly', 'Monthly'], ['month', L.MONTHS[S.month]]].map(([k, l]) => `<button class="${f === k ? 'active' : ''}" data-act="goal-filter" data-f="${k}">${l}</button>`).join('')}</div></div>
    ${list.length ? `<div class="goal-grid">${list.map(goalCard).join('')}</div>` : `<div class="card pad"><div class="empty"><span class="big">◎</span>No goals for ${S.year} yet.<br>Create one here, or tell Mono “add yearly goal save 300000 reward Goa trip”.<br><br><button class="btn primary" data-act="goal-add">Create your first goal</button></div></div>`}`;
}
function goalForm(g) {
  g = g || {}; const type = g.goal_type || 'money'; const period = g.period || 'yearly';
  const parents = S.goals.filter(x => x.period === 'yearly' && x.id !== g.id);
  return `<form data-form="goal"><input type="hidden" name="id" value="${esc(g.id || '')}">
    <div class="field"><label>GOAL</label><input class="input" name="title" required maxlength="150" value="${esc(g.title || '')}" placeholder="e.g. Build my emergency fund"></div>
    <div class="grid-2"><div class="field"><label>TYPE</label><select class="input" name="goal_type" data-act-change="goal-type" ${g.id ? 'disabled' : ''}>${Object.entries(L.GOAL_TYPES).map(([k, v]) => opt(k, v, type)).join('')}</select>${g.id ? `<input type="hidden" name="goal_type" value="${type}">` : ''}</div>
    <div class="field"><label>PERIOD</label><select class="input" name="period" data-act-change="goal-period">${opt('yearly', 'Yearly', period)}${opt('monthly', 'Monthly', period)}</select></div></div>
    <div class="grid-2"><div class="field"><label>YEAR</label><input class="input" name="year" type="number" min="2000" max="2100" value="${g.year || S.year}" required></div>
    <div class="field ${period === 'monthly' ? '' : 'hidden'}" id="gf-month"><label>MONTH</label><select class="input" name="month">${L.MONTHS.map((m, i) => opt(i + 1, m, g.month || S.month + 1)).join('')}</select></div></div>
    <div class="grid-2 ${type === 'milestone' ? 'hidden' : ''}" id="gf-target"><div class="field"><label>TARGET</label><input class="input" name="target" inputmode="decimal" value="${g.target ?? ''}" placeholder="${type === 'money' ? '300000' : '20'}"></div>
    <div class="field ${type === 'count' || type === 'habit' ? '' : 'hidden'}" id="gf-unit"><label>UNIT</label><input class="input" name="unit" maxlength="30" value="${esc(g.unit || (type === 'habit' ? 'days' : ''))}" placeholder="workouts, books…"></div></div>
    <div class="field ${type === 'money' ? '' : 'hidden'}" id="gf-source"><label>HOW SHOULD PROGRESS BE TRACKED?</label><select class="input" name="money_source">${opt('savings', 'Automatically — income minus expenses in the period', g.money_source || 'savings')}${opt('manual', 'Manually — I add contributions myself', g.money_source)}</select></div>
    <div class="field ${type === 'habit' ? '' : 'hidden'}" id="gf-task"><label>LINKED DAILY TASK</label><select class="input" name="linked_task_id"><option value="">Create a daily task with the goal name</option>${S.tasks.filter(t => t.frequency === 'daily').map(t => opt(t.id, t.title, g.linked_task_id)).join('')}</select><span class="hint">Each day you tick this task counts toward the goal.</span></div>
    <div class="field ${type === 'milestone' && !g.id ? '' : 'hidden'}" id="gf-ms"><label>MILESTONES (ONE PER LINE)</label><textarea class="input" name="milestones" rows="4" placeholder="Python basics&#10;SQL&#10;LangChain&#10;Build a RAG project"></textarea></div>
    <div class="field"><label>REWARD (OPTIONAL)</label><input class="input" name="reward" maxlength="150" value="${esc(g.reward || '')}" placeholder="e.g. Weekend trip to Goa"></div>
    <div class="field ${period === 'monthly' && parents.length ? '' : 'hidden'}" id="gf-parent"><label>ROLLS UP INTO (OPTIONAL)</label><select class="input" name="parent_goal_id"><option value="">— none —</option>${parents.map(p => opt(p.id, `${p.title} (${p.year})`, g.parent_goal_id)).join('')}</select></div>
    <div class="form-error"></div><button class="btn primary block">${g.id ? 'Save goal' : 'Create goal'}</button></form>`;
}
function goalDetail(g) {
  const p = L.goalProgress(g, gctx(), today()); const monthly = g.period === 'yearly' ? L.goalMonthly(g, gctx()) : null;
  const max = monthly ? Math.max(1, ...monthly.map(Math.abs)) : 1;
  const ms = S.milestones.filter(m => m.goal_id === g.id).sort((a, b) => (a.sort - b.sort) || String(a.created_at).localeCompare(String(b.created_at)));
  const logs = S.goalLogs.filter(l => l.goal_id === g.id).sort((a, b) => b.logged_on.localeCompare(a.logged_on)).slice(0, 12);
  const kids = S.goals.filter(x => x.parent_goal_id === g.id);
  return `<div class="grid-3" style="margin-bottom:10px"><div class="kv" style="display:block"><span>Progress</span><br><b style="font-size:20px">${p.pct.toFixed(1)}%</b></div><div class="kv" style="display:block"><span>Current</span><br><b style="font-size:16px">${L.fmtGoalValue(g, p.current)}</b></div><div class="kv" style="display:block"><span>Status</span><br><span class="pill ${p.tone}">${p.status}</span></div></div>
    <div class="track" style="margin:6px 0 16px"><span style="width:${p.bar.toFixed(1)}%"></span><i class="exp" style="left:${Math.min(100, p.expected).toFixed(1)}%"></i></div>
    ${monthly ? `<b style="font-size:13px">Month by month</b><div class="gm-bars" style="margin-top:10px">${monthly.map((v, i) => `<i class="${v < 0 ? 'neg' : ''}" style="height:${(Math.abs(v) / max * 100).toFixed(1)}%" title="${L.MONTHS[i]}: ${g.goal_type === 'money' ? L.inr(v) : v}"></i>`).join('')}</div><div class="bar-labels">${L.MONTHS_SHORT.map(m => `<span>${m[0]}</span>`).join('')}</div><br>` : ''}
    ${kids.length ? `<b style="font-size:13px">Monthly goals rolling up</b><div class="list">${kids.map(k => { const kp = L.goalProgress(k, gctx(), today()); return `<div class="kv"><span>${esc(k.title)} · ${L.MONTHS_SHORT[k.month - 1]}</span><b>${kp.pct.toFixed(0)}%</b></div>`; }).join('')}</div><br>` : ''}
    ${g.goal_type === 'milestone' ? `<b style="font-size:13px">Milestones</b><div>${ms.map(m => `<div class="ms ${m.done ? 'done' : ''}"><input type="checkbox" data-act="ms-toggle" data-id="${m.id}" ${m.done ? 'checked' : ''} aria-label="Done"><span style="flex:1">${esc(m.title)}</span><button class="mini" data-act="ms-del" data-id="${m.id}" aria-label="Delete">${icon('trash')}</button></div>`).join('') || '<div class="meta">No milestones yet.</div>'}</div>
      <form data-form="ms-add" style="display:flex;gap:8px;margin:10px 0 16px"><input type="hidden" name="goal_id" value="${g.id}"><input class="input" name="title" required maxlength="150" placeholder="Add a milestone…"><button class="btn primary">${icon('plus')}</button></form>` : ''}
    ${logs.length ? `<b style="font-size:13px">Recent logs</b><div class="list">${logs.map(l => `<div class="kv"><span>${L.prettyDate(l.logged_on)}${l.note ? ' · ' + esc(l.note) : ''}</span><span style="display:flex;gap:6px;align-items:center"><b style="color:var(--ink)">${g.goal_type === 'money' ? L.inr(l.amount) : (l.amount > 0 ? '+' : '') + l.amount}</b><button class="mini" data-act="log-del" data-id="${l.id}" data-goal="${g.id}" aria-label="Delete log">${icon('trash')}</button></span></div>`).join('')}</div><br>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="goal-edit" data-id="${g.id}">${icon('edit')} Edit</button><button class="btn danger" data-act="goal-del" data-id="${g.id}">${icon('trash')} Delete</button></div>`;
}

// ---------- Tasks ----------
function taskRow(t) {
  const done = L.isTaskDone(t, S.completions, today()); const streak = L.taskStreak(t, S.completions, today());
  const overdue = t.frequency === 'once' && !done && t.due_date && t.due_date < todayISO();
  const sub = t.frequency === 'daily' ? 'Every day' : t.frequency === 'monthly' ? `This month · ${L.MONTHS[new Date().getMonth()]}` : t.due_date ? `${overdue ? 'Overdue · ' : 'Due '}${L.prettyDate(t.due_date)}` : 'To-do';
  return `<div class="task ${done ? 'done' : ''}"><input type="checkbox" class="check" data-act="task-toggle" data-id="${t.id}" ${done ? 'checked' : ''} aria-label="Mark ${esc(t.title)} done"><div class="t"><b>${esc(t.title)}</b><small style="${overdue ? 'color:var(--bad)' : ''}">${sub}</small></div>${streak > 1 ? `<span class="streak">🔥 ${streak}</span>` : ''}<button class="mini" data-act="task-del" data-id="${t.id}" aria-label="Delete">${icon('trash')}</button></div>`;
}
function heatmap() {
  const y = S.year, m = S.month; const first = new Date(y, m, 1); const lead = (first.getDay() + 6) % 7; const n = L.daysInMonth(y, m); const tISO = todayISO();
  const cells = []; for (let i = 0; i < lead; i++) cells.push('<div class="d blank"></div>');
  for (let d = 1; d <= n; d++) {
    const iso = `${y}-${L.pad2(m + 1)}-${L.pad2(d)}`; const r = iso > tISO ? null : L.dayCompletionRatio(S.tasks, S.completions, iso);
    const lv = r === null ? '' : r >= 1 ? 'l4' : r >= .66 ? 'l3' : r >= .33 ? 'l2' : r > 0 ? 'l1' : '';
    cells.push(`<div class="d ${lv} ${iso === tISO ? 'today' : ''}" title="${iso}${r !== null ? ' · ' + Math.round(r * 100) + '% of daily tasks' : ''}">${d}</div>`);
  }
  return `<div class="heat">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<div class="dow">${x}</div>`).join('')}${cells.join('')}</div>`;
}
function pageTasks() {
  const tab = S.taskTab; const list = S.tasks.filter(t => tab === 'all' || t.frequency === (tab === 'todo' ? 'once' : tab))
    .sort((a, b) => Number(L.isTaskDone(a, S.completions, today())) - Number(L.isTaskDone(b, S.completions, today())) || String(a.due_date || '9').localeCompare(String(b.due_date || '9')));
  const daily = S.tasks.filter(t => t.frequency === 'daily'); const dDone = daily.filter(t => L.isTaskDone(t, S.completions, today())).length;
  const best = Math.max(0, ...daily.map(t => L.taskStreak(t, S.completions, today())));
  const monthly = S.tasks.filter(t => t.frequency === 'monthly'); const mDone = monthly.filter(t => L.isTaskDone(t, S.completions, today())).length;
  const todos = S.tasks.filter(t => t.frequency === 'once' && !L.isTaskDone(t, S.completions, today())).length;
  return `<div class="heading"><div><p class="eyebrow">Tasks & habits</p><h1>One good day at a time.</h1><p>Daily habits reset every morning. Monthly tasks reset every month.</p></div></div>
    <div class="grid metrics">${metric('teal', 'tasks', 'Today', `${dDone}/${daily.length}`, 'daily habits done')}${metric('gold', 'ai', 'Best streak', `${best} day${best === 1 ? '' : 's'}`, 'Keep the chain going')}${metric('blue', 'overview', 'This month', `${mDone}/${monthly.length}`, 'monthly tasks done')}${metric('coral', 'goals', 'Open to-dos', String(todos), 'one-time tasks')}</div>
    <div class="grid cols-main"><div class="card"><div class="card-head"><div class="seg">${[['daily', 'Daily'], ['monthly', 'Monthly'], ['todo', 'To-do'], ['all', 'All']].map(([k, l]) => `<button class="${tab === k ? 'active' : ''}" data-act="task-tab" data-t="${k}">${l}</button>`).join('')}</div></div>
      <div class="card-body"><form data-form="task" style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap"><input class="input" name="title" required maxlength="150" placeholder="Add a ${tab === 'monthly' ? 'monthly task' : tab === 'todo' ? 'to-do' : 'daily habit'}…" style="flex:1;min-width:180px">
        <input type="hidden" name="frequency" value="${tab === 'monthly' ? 'monthly' : tab === 'todo' ? 'once' : tab === 'all' ? 'once' : 'daily'}">${tab === 'todo' || tab === 'all' ? `<input class="input" type="date" name="due_date" style="width:auto" aria-label="Due date">` : ''}<button class="btn primary">${icon('plus')} Add</button></form>
        ${list.length ? list.map(taskRow).join('') : `<div class="empty"><span class="big">☀️</span>Nothing here yet.</div>`}</div></div>
      <div class="card"><div class="card-head"><div><h2>Consistency · ${esc(periodLabel())}</h2><p>Share of daily habits completed each day</p></div></div><div class="card-body">${heatmap()}</div></div></div>`;
}

// ---------- Credit cards ----------
const CARD_COLORS = ['#173A47', '#2B2F6B', '#5B2A4E', '#1F4D3A', '#4A3A1F', '#222B36'];
function pageCards() {
  const t = today();
  const cards = S.cards.map(c => ({ c, s: L.cardSummary(c, S.transactions, S.payments, t) }));
  const totOut = cards.reduce((a, x) => a + Math.max(0, x.s.outstanding), 0); const cycle = cards.reduce((a, x) => a + x.s.cycleSpend, 0);
  const lim = cards.reduce((a, x) => a + x.s.limit, 0);
  const nextDue = cards.filter(x => x.s.cycle?.due).sort((a, b) => a.s.cycle.due - b.s.cycle.due)[0];
  const cardTx = S.transactions.filter(x => x.card_id).sort((a, b) => b.txn_date.localeCompare(a.txn_date)).slice(0, 8);
  return `<div class="heading"><div><p class="eyebrow">Credit cards</p><h1>Credit, without the chaos.</h1><p>Cycle spend, outstanding and due dates — all in one glance.</p></div><div class="actions"><button class="btn" data-act="card-pay">Record payment</button><button class="btn primary" data-act="card-add">${icon('plus')} Add card</button></div></div>
    <div class="grid metrics">${metric('coral', 'cards', 'Outstanding', L.inr(totOut), 'Card spend minus payments')}${metric('teal', 'money', 'This cycle', L.inr(cycle), 'Since last statement')}${metric('blue', 'percent', 'Utilisation', lim ? (totOut / lim * 100).toFixed(1) + '%' : '—', lim ? `of ${L.inrShort(lim)} limit` : 'Add limits to track')}${metric('gold', 'overview', 'Next due', nextDue ? L.prettyDate(L.toISO(nextDue.s.cycle.due), false) : '—', nextDue ? esc(nextDue.c.name) : 'Set statement & due days')}</div>
    ${cards.length ? `<div class="cc-grid" style="margin-bottom:16px">${cards.map(({ c, s }) => `<div class="card" style="padding:14px"><div class="cc" style="background:linear-gradient(135deg,${c.color || '#173A47'},${c.color || '#173A47'}CC 60%,#0E9F91)"><div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1"><span class="bank">${esc(c.bank || c.name)}</span><span>✦</span></div><div class="chip"></div><div style="position:relative;z-index:1"><div class="num">•••• •••• •••• ${esc(c.last4 || '••••')}</div><div class="bottom" style="margin-top:12px"><span>${esc(c.name)}</span><span>${s.limit ? 'Limit ' + L.inrShort(s.limit) : ''}</span></div></div></div>
      <div style="padding:14px 6px 2px"><div class="kv"><span>Outstanding</span><b>${L.inr(s.outstanding)}</b></div><div class="kv"><span>This cycle</span><b>${L.inr(s.cycleSpend)}</b></div>
      ${s.utilization !== null ? `<div style="padding:10px 0"><div class="track"><span class="${s.utilization > 70 ? 'bad' : s.utilization > 30 ? 'warn' : ''}" style="width:${Math.min(100, s.utilization).toFixed(1)}%"></span></div><div class="meta" style="font-size:11px;color:var(--muted);margin-top:6px">${s.utilization.toFixed(1)}% utilisation</div></div>` : ''}
      <div class="kv"><span>Next statement</span><b>${s.cycle ? L.prettyDate(L.toISO(s.cycle.nextStatement)) : '—'}</b></div><div class="kv"><span>Payment due</span>${s.cycle?.due ? `<span class="pill ${L.dayDiff(t, s.cycle.due) <= 5 ? 'bad' : 'warn'}">${L.prettyDate(L.toISO(s.cycle.due))}</span>` : '<b>—</b>'}</div>
      <div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm soft" data-act="card-pay" data-id="${c.id}">Pay bill</button><button class="btn sm" data-act="card-edit" data-id="${c.id}">${icon('edit')} Edit</button><button class="btn sm danger" data-act="card-del" data-id="${c.id}" aria-label="Delete card">${icon('trash')}</button></div></div></div>`).join('')}</div>`
    : `<div class="card pad" style="margin-bottom:16px"><div class="empty"><span class="big">💳</span>No cards yet. Add one to track spends, statements and dues.<br>Only the last 4 digits are ever stored — never full numbers or CVV.<br><br><button class="btn primary" data-act="card-add">Add your first card</button></div></div>`}
    <div class="grid cols-even"><div class="card"><div class="card-head"><div><h2>Recent card spends</h2></div></div><div class="card-body" style="padding-top:6px">${cardTx.length ? cardTx.map(x => txRow(x)).join('') : '<div class="empty">No card transactions yet.</div>'}</div></div>
      <div class="card"><div class="card-head"><div><h2>Payments</h2></div></div><div class="card-body" style="padding-top:6px">${S.payments.length ? [...S.payments].sort((a, b) => b.paid_on.localeCompare(a.paid_on)).slice(0, 8).map(p => `<div class="row"><div class="ic">✓</div><div class="main-t"><b>${esc(cardById(p.card_id)?.name || 'Card')}</b><small>${L.prettyDate(p.paid_on)}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div class="amt income">${L.inr(p.amount)}</div><div class="row-actions"><button class="mini" data-act="pay-del" data-id="${p.id}" aria-label="Delete">${icon('trash')}</button></div></div>`).join('') : '<div class="empty">No payments recorded.</div>'}</div></div></div>`;
}
function cardForm(c) {
  c = c || {};
  return `<form data-form="card"><input type="hidden" name="id" value="${esc(c.id || '')}">
    <div class="grid-2"><div class="field"><label>CARD NAME</label><input class="input" name="name" required maxlength="60" value="${esc(c.name || '')}" placeholder="HDFC Millennia"></div><div class="field"><label>BANK</label><input class="input" name="bank" maxlength="60" value="${esc(c.bank || '')}" placeholder="HDFC Bank"></div></div>
    <div class="grid-2"><div class="field"><label>LAST 4 DIGITS (OPTIONAL)</label><input class="input" name="last4" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${esc(c.last4 || '')}" placeholder="4821"></div><div class="field"><label>CREDIT LIMIT (₹)</label><input class="input" name="credit_limit" inputmode="decimal" value="${c.credit_limit ?? ''}" placeholder="200000"></div></div>
    <div class="grid-2"><div class="field"><label>STATEMENT DAY (1–31)</label><input class="input" name="statement_day" type="number" min="1" max="31" value="${c.statement_day ?? ''}" placeholder="18"></div><div class="field"><label>DUE DAY (1–31)</label><input class="input" name="due_day" type="number" min="1" max="31" value="${c.due_day ?? ''}" placeholder="5"></div></div>
    <div class="field"><label>COLOUR</label><div style="display:flex;gap:8px">${CARD_COLORS.map(col => `<label style="cursor:pointer"><input type="radio" name="color" value="${col}" ${(c.color || CARD_COLORS[0]) === col ? 'checked' : ''} style="accent-color:${col}"> <span class="dot" style="background:${col};width:18px;height:18px"></span></label>`).join('')}</div></div>
    <p style="font-size:11px;color:var(--muted)">Never enter your full card number, CVV or PIN.</p><div class="form-error"></div><button class="btn primary block">${c.id ? 'Save card' : 'Add card'}</button></form>`;
}
function payForm(cardId) {
  return `<form data-form="pay"><div class="field"><label>CARD</label><select class="input" name="card_id" required>${S.cards.map(c => opt(c.id, c.name, cardId)).join('')}</select></div>
    <div class="grid-2"><div class="field"><label>AMOUNT PAID (₹)</label><input class="input" name="amount" inputmode="decimal" required></div><div class="field"><label>DATE</label><input class="input" type="date" name="paid_on" value="${todayISO()}" required></div></div>
    <div class="field"><label>NOTE</label><input class="input" name="note" maxlength="200"></div><div class="form-error"></div><button class="btn primary block">Record payment</button></form>`;
}

// ---------- Reports ----------
function pageReports() {
  const y = S.year; const ser = L.monthlySeries(S.transactions, y); const yt = L.totals(L.inYear(S.transactions, y));
  const cats = L.byCategory(L.inYear(S.transactions, y), S.categories);
  const catMonthly = cats.slice(0, 8).map(c => ({ c, m: L.MONTHS.map((_, i) => L.totals(L.inMonth(S.transactions, y, i).filter(t => t.category_id === c.id)).expense) }));
  const best = ser.map((t, i) => ({ i, t })).filter(x => x.t.income > 0).sort((a, b) => (b.t.rate ?? -1e9) - (a.t.rate ?? -1e9))[0];
  return `<div class="heading"><div><p class="eyebrow">Reports · ${y}</p><h1>Your year, in perspective.</h1><p>Tap any month to open its dashboard. Export everything to Excel — one sheet per month.</p></div>
    <div class="actions"><button class="btn" data-act="export-json">${icon('download')} Backup (JSON)</button><button class="btn primary" data-act="export-xlsx">${icon('download')} Export ${y} to Excel</button></div></div>
    <div class="grid metrics">${metric('teal', 'up', 'Income', L.inr(yt.income), `${y} total`)}${metric('coral', 'down', 'Expenses', L.inr(yt.expense), `${yt.count} transactions`)}${metric('blue', 'wallet', 'Saved', L.inr(yt.net), yt.rate === null ? '—' : yt.rate.toFixed(1) + '% savings rate')}${metric('gold', 'goals', 'Best month', best ? L.MONTHS[best.i] : '—', best && best.t.rate !== null ? best.t.rate.toFixed(0) + '% saved' : 'Add income to compare')}</div>
    <div class="card" style="margin-bottom:16px"><div class="card-head"><div><h2>Month by month</h2><p>Tap a row to drill into that month</p></div></div><div class="card-body table-wrap"><table class="t"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Expenses</th><th class="num">Saved</th><th class="num">Rate</th><th class="num">Credit card</th><th class="num">Entries</th></tr></thead><tbody>
      ${ser.map((t, i) => `<tr class="click" data-act="report-month" data-m="${i}"><td><b>${L.MONTHS[i]}</b></td><td class="num">${L.inr(t.income)}</td><td class="num">${L.inr(t.expense)}</td><td class="num" style="color:${t.net < 0 ? 'var(--bad)' : 'inherit'}">${L.inr(t.net)}</td><td class="num">${t.rate === null ? '—' : `<span class="pill ${t.rate >= 30 ? 'ok' : t.rate >= 0 ? 'warn' : 'bad'}">${t.rate.toFixed(0)}%</span>`}</td><td class="num">${L.inr(t.credit)}</td><td class="num">${t.count}</td></tr>`).join('')}
      </tbody><tfoot><tr><td>Total</td><td class="num">${L.inr(yt.income)}</td><td class="num">${L.inr(yt.expense)}</td><td class="num">${L.inr(yt.net)}</td><td class="num">${yt.rate === null ? '—' : yt.rate.toFixed(0) + '%'}</td><td class="num">${L.inr(yt.credit)}</td><td class="num">${yt.count}</td></tr></tfoot></table></div></div>
    <div class="card"><div class="card-head"><div><h2>Categories across the year</h2><p>Top ${catMonthly.length} spending categories by month</p></div></div><div class="card-body table-wrap">${catMonthly.length ? `<table class="t"><thead><tr><th>Category</th>${L.MONTHS_SHORT.map(m => `<th class="num">${m}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>
      ${catMonthly.map(({ c, m }) => `<tr><td><i class="dot" style="background:${c.color}"></i>${esc(c.name)}</td>${m.map((v, i) => `<td class="num" style="cursor:${v ? 'pointer' : 'default'};color:${v ? 'inherit' : 'var(--muted)'}" ${v ? `data-act="report-cat" data-m="${i}" data-id="${c.id || '__none'}"` : ''}>${v ? L.inrShort(v) : '·'}</td>`).join('')}<td class="num"><b>${L.inrShort(c.amount)}</b></td></tr>`).join('')}
      </tbody></table>` : '<div class="empty">No expenses this year yet.</div>'}</div></div>`;
}

// ---------- Settings ----------
function pageSettings() {
  const theme = localStorage.getItem(THEME_KEY) || 'system'; const link = setupLink();
  const cats = [...S.categories].sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));
  return `<div class="heading"><div><p class="eyebrow">Settings</p><h1>Make it yours.</h1><p>Profile, salary, categories, appearance and devices.</p></div></div>
    <div class="grid cols-even">
      <div class="card pad"><h2 style="margin:0 0 14px;font-size:15px">Profile & salary</h2><form data-form="profile">
        <div class="field"><label>DISPLAY NAME</label><input class="input" name="display_name" maxlength="60" value="${esc(S.profile?.display_name || '')}" placeholder="${esc(firstName())}"></div>
        <div class="grid-2"><div class="field"><label>MONTHLY SALARY (₹)</label><input class="input" name="monthly_salary" inputmode="decimal" value="${S.profile?.monthly_salary ?? ''}" placeholder="85000"></div>
        <div class="field"><label>SALARY DAY</label><input class="input" name="salary_day" type="number" min="1" max="31" value="${S.profile?.salary_day ?? ''}" placeholder="1"></div></div>
        <p style="font-size:11px;color:var(--muted);margin-top:0">When set, the Overview reminds you to record your salary each month with one tap.</p>
        <div class="form-error"></div><button class="btn primary">Save profile</button></form></div>
      <div class="card pad"><h2 style="margin:0 0 14px;font-size:15px">Appearance</h2><div class="seg">${[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button class="${theme === k ? 'active' : ''}" data-act="theme" data-t="${k}">${l}</button>`).join('')}</div>
        <h2 style="margin:22px 0 8px;font-size:15px">Use on your phone</h2><p style="font-size:12.5px;color:var(--ink-2);line-height:1.6;margin:0 0 10px">Open this link once on your phone — it connects the app automatically. Then sign in and choose <b>Add to Home screen</b>.</p>
        <div style="display:flex;gap:8px"><input class="input" readonly value="${esc(link)}" aria-label="Setup link" style="font-size:11px"><button class="btn" data-act="copy-link">Copy</button></div>
        <p style="font-size:11px;color:var(--muted)">The link contains only your public project URL and anon key — never your password.</p>
        <h2 style="margin:22px 0 8px;font-size:15px">Account</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="sign-out">${icon('logout')} Sign out</button><button class="btn" data-act="ai-test">Test AI connection</button><button class="btn danger" data-act="reset-config">Disconnect device</button></div>
        <p style="font-size:11px;color:var(--muted);margin-top:14px">MONO v${VERSION} · signed in as ${esc(S.user?.email || '')}</p></div>
    </div>
    <div class="card"><div class="card-head"><div><h2>Categories</h2><p>Keywords teach auto-classification — e.g. “blinkit” → Groceries.</p></div><button class="btn sm primary" data-act="cat-add">${icon('plus')} Add</button></div>
      <div class="card-body table-wrap"><table class="t"><thead><tr><th>Category</th><th>Type</th><th class="num">Monthly budget</th><th>Keywords</th><th></th></tr></thead><tbody>
      ${cats.map(c => `<tr><td><span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;background:${c.color}22;margin-right:8px">${esc(c.icon || '◈')}</span><b>${esc(c.name)}</b></td><td><span class="pill ${c.kind === 'income' ? 'ok' : 'muted'}">${c.kind}</span></td><td class="num">${c.monthly_budget ? L.inr(c.monthly_budget) : '—'}</td><td style="max-width:320px;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:12px">${esc((c.keywords || []).join(', ')) || '—'}</td><td><div style="display:flex;gap:2px;justify-content:flex-end"><button class="mini" data-act="cat-edit" data-id="${c.id}" aria-label="Edit">${icon('edit')}</button><button class="mini" data-act="cat-del" data-id="${c.id}" aria-label="Delete">${icon('trash')}</button></div></td></tr>`).join('')}
      </tbody></table></div></div>`;
}
function catForm(c) {
  c = c || {};
  return `<form data-form="cat"><input type="hidden" name="id" value="${esc(c.id || '')}">
    <div class="grid-2"><div class="field"><label>NAME</label><input class="input" name="name" required maxlength="50" value="${esc(c.name || '')}"></div><div class="field"><label>ICON (EMOJI)</label><input class="input" name="icon" maxlength="4" value="${esc(c.icon || '◈')}"></div></div>
    <div class="grid-2"><div class="field"><label>TYPE</label><select class="input" name="kind">${opt('expense', 'Expense', c.kind || 'expense')}${opt('income', 'Income', c.kind)}</select></div><div class="field"><label>MONTHLY BUDGET (₹)</label><input class="input" name="monthly_budget" inputmode="decimal" value="${c.monthly_budget ?? ''}" placeholder="Optional"></div></div>
    <div class="field"><label>KEYWORDS (COMMA SEPARATED)</label><input class="input" name="keywords" value="${esc((c.keywords || []).join(', '))}" placeholder="swiggy, zomato, restaurant"></div>
    <div class="field"><label>COLOUR</label><input class="input" type="color" name="color" value="${esc(c.color || L.PALETTE[S.categories.length % L.PALETTE.length])}" style="height:44px;padding:4px"></div>
    <div class="form-error"></div><button class="btn primary block">${c.id ? 'Save category' : 'Add category'}</button></form>`;
}

// ---------- AI / chat engine ----------
function saveChat() { try { localStorage.setItem(CHAT_KEY + '.' + S.user.id, JSON.stringify({ chat: S.chat.slice(-60), pending: S.pending })); } catch { /* ignore */ } }
function loadChat() {
  try { const d = JSON.parse(localStorage.getItem(CHAT_KEY + '.' + S.user.id) || 'null'); if (d) { S.chat = d.chat || []; S.pending = d.pending || {}; for (const p of Object.values(S.pending)) if (p.status === 'running') p.status = 'pending'; } } catch { /* ignore */ }
}
function parserCtx() { return { today: today(), categories: S.categories, cards: S.cards, goals: S.goals, milestones: S.milestones, tasks: S.tasks, growth: GR.rulesContext(todayISO()) }; }
async function callAI(text) {
  const context = {
    today: todayISO(), weekday: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
    categories: S.categories.map(c => ({ name: c.name, kind: c.kind })), cards: S.cards.map(c => c.name),
    goals: S.goals.map(g => ({ title: g.title, goal_type: g.goal_type, period: g.period, year: g.year, month: g.month, milestones: S.milestones.filter(m => m.goal_id === g.id).map(m => m.title) })),
    tasks: S.tasks.map(t => ({ title: t.title, frequency: t.frequency, done_now: L.isTaskDone(t, S.completions, today()) })), payment_methods: L.PAYMENT_METHODS,
      growth_today: GR.chatContext(todayISO()),
  };
  const history = S.chat.slice(-7, -1).map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: String(m.text).slice(0, 500) }));
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('AI took too long to respond')), 30000));
  const call = sb.functions.invoke(AI_FUNCTION, { body: { message: text, context, history } });
  const { data, error } = await Promise.race([call, timeout]);
  if (error) {
    let msg = error.message || 'AI unavailable';
    try { if (error.context && typeof error.context.json === 'function') { const j = await error.context.json(); msg = j.error || msg; } } catch { /* ignore */ }
    if (/not found|404/i.test(msg)) msg = 'AI function not deployed yet';
    throw new Error(msg);
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.actions)) throw new Error('Unexpected AI response');
  return data;
}
async function sendChat(text) {
  text = String(text || '').trim(); if (!text || S.busy) return;
  S.chat.push({ role: 'user', text }); S.busy = true; render();
  let result, engine;
  try { result = await callAI(text); engine = `✦ Gemini${result.model ? ' · ' + result.model : ''}`; S.aiMode = 'ai'; S.aiNote = ''; }
  catch (e) { result = L.parseMessage(text, parserCtx()); engine = `⚡ Smart rules · AI offline: ${String(e.message || 'unavailable').slice(0, 120)}`; S.aiMode = 'rules'; S.aiNote = `AI offline: ${e.message}. Using built-in rules.`; }
  const { actions, errors } = L.normalizeActions(result.actions, today());
  const queries = actions.filter(a => a.type === 'query'); const changes = actions.filter(a => a.type !== 'query');
  let reply = String(result.reply || '').slice(0, 1200).trim();
  const dataCtx = { today: today(), transactions: S.transactions, categories: S.categories, cards: S.cards };
  for (const q of queries) reply += (reply ? '\n\n' : '') + (q.metric === 'growth_today' ? GR.todaySummary(todayISO()) + '\n\n' + tasksPendingText() : L.answerQuery(q, dataCtx));
  if (errors.length && !actions.length) reply += (reply ? '\n' : '') + errors.join(' ');
  if (!reply) reply = changes.length ? 'Please confirm:' : "I didn't catch that — try “spent 250 on coffee”.";
  const msg = { role: 'ai', text: reply, engine };
  if (changes.length) {
    const pid = uid(); const ctx = { ...parserCtx(), transactions: S.transactions };
    S.pending[pid] = { actions: changes, lines: changes.map(a => L.describeAction(a, ctx)), status: 'pending' }; msg.pid = pid;
  }
  S.chat.push(msg); S.busy = false; saveChat(); render();
}
function tasksPendingText() {
  const t = today(); const open = S.tasks.filter(x => !L.isTaskDone(x, S.completions, t));
  if (!S.tasks.length) return '🗂 No tasks yet.';
  if (!open.length) return '🗂 All your tasks are done ✓';
  const label = x => x.frequency === 'monthly' ? ' (this month)' : x.frequency === 'daily' ? ' (today)' : x.due_date ? ` (due ${L.prettyDate(x.due_date, false)})` : '';
  return `🗂 Tasks still open:\n${open.slice(0, 10).map(x => `• ${x.title}${label(x)}`).join('\n')}${open.length > 10 ? `\n…and ${open.length - 10} more` : ''}`;
}
function resolveCategory(name, kind, description) {
  const pool = S.categories.filter(c => c.kind === kind);
  return (name && L.findByName(pool, name)) || L.guessCategory(description || '', S.categories, kind) || L.fallbackCategory(S.categories, kind);
}
function resolveCard(name, payment) {
  if (name) { const c = L.findByName(S.cards, name) || L.findByName(S.cards, name, 'bank'); if (c) return c; }
  if (payment === 'Credit card' && S.cards.length === 1) return S.cards[0];
  return null;
}
function needGoal(name) { const g = L.findByName(S.goals, name, 'title'); if (!g) throw new Error(`No goal called “${name}”`); return g; }
function needTask(name) { const t = L.findByName(S.tasks, name, 'title'); if (!t) throw new Error(`No task called “${name}”`); return t; }
function needCategory(name) { const c = L.findByName(S.categories, name); if (!c) throw new Error(`No category called “${name}”`); return c; }
async function completeTask(t, dateISO) {
  const d = L.fromISO(dateISO) || today(); const key = L.taskPeriodKey(t, d);
  if (t.frequency === 'once' ? S.completions.some(c => c.task_id === t.id) : S.completions.some(c => c.task_id === t.id && c.done_on === key)) return `“${t.title}” was already done`;
  await dbInsert('completions', { task_id: t.id, done_on: key }); return `Marked “${t.title}” done`;
}
async function createGoal(a) {
  let linked = null;
  if (a.goal_type === 'habit') {
    linked = a.linked_task ? L.findByName(S.tasks.filter(t => t.frequency === 'daily'), a.linked_task, 'title') : null;
    if (!linked) linked = await dbInsert('tasks', { title: a.linked_task || a.title, frequency: 'daily' });
  }
  const parent = a.parent_goal ? L.findByName(S.goals.filter(g => g.period === 'yearly'), a.parent_goal, 'title') : null;
  const g = await dbInsert('goals', { title: a.title, goal_type: a.goal_type, period: a.period, year: a.year, month: a.period === 'monthly' ? a.month : null, target: a.goal_type === 'milestone' ? null : a.target,
    unit: a.unit || (a.goal_type === 'habit' ? 'days' : null), money_source: a.goal_type === 'money' ? a.money_source : null, reward: a.reward || null, linked_task_id: linked ? linked.id : null, parent_goal_id: parent && a.period === 'monthly' ? parent.id : null });
  let i = 0; for (const m of a.milestones || []) await dbInsert('milestones', { goal_id: g.id, title: m, sort: i++ });
  return g;
}
async function executeAction(a) {
  switch (a.type) {
    case 'add_transaction': {
      const c = resolveCategory(a.category, a.txn_type, a.description); const card = resolveCard(a.card, a.payment_method);
      const payment = card ? 'Credit card' : a.payment_method;
      await dbInsert('transactions', { txn_date: a.date, type: a.txn_type, amount: a.amount, description: a.description, category_id: c ? c.id : null, payment_method: payment, card_id: payment === 'Credit card' && card ? card.id : null, notes: a.notes || null, source: 'chat' });
      return `Saved ${a.txn_type} ${L.inr(a.amount)} → ${c ? c.name : 'Uncategorised'}`;
    }
    case 'edit_transaction': case 'delete_transaction': {
      const t = L.findTransaction(S.transactions, a.match, S.categories); if (!t) throw new Error('No matching transaction found');
      if (a.type === 'delete_transaction') { await removeRow('transactions', t.id); return `Deleted “${t.description}” ${L.inr(t.amount)}`; }
      const ch = a.changes; const patch = {};
      if (ch.amount) patch.amount = ch.amount; if (ch.description) patch.description = ch.description; if (ch.date) patch.txn_date = ch.date; if (ch.txn_type) patch.type = ch.txn_type;
      if (ch.category) { const kind = ch.txn_type || t.type; const c = L.findByName(S.categories.filter(x => x.kind === kind), ch.category); if (!c) throw new Error(`No category called “${ch.category}” — create it first`); patch.category_id = c.id; }
      if (ch.payment_method) { patch.payment_method = ch.payment_method; if (ch.payment_method !== 'Credit card') patch.card_id = null; }
      if (ch.card) { const card = resolveCard(ch.card, 'Credit card'); if (card) { patch.card_id = card.id; patch.payment_method = 'Credit card'; } }
      await dbUpdate('transactions', t.id, patch); return `Updated “${t.description}”`;
    }
    case 'add_category': {
      const ex = L.findByName(S.categories, a.name); if (ex && L.norm(ex.name) === L.norm(a.name)) return `“${ex.name}” already exists`;
      await dbInsert('categories', { name: a.name, kind: a.kind, monthly_budget: a.monthly_budget, keywords: a.keywords, color: L.PALETTE[S.categories.length % L.PALETTE.length], icon: '◈' }); return `Created category “${a.name}”`;
    }
    case 'rename_category': { const c = needCategory(a.name); await dbUpdate('categories', c.id, { name: a.new_name }); return `Renamed to “${a.new_name}”`; }
    case 'delete_category': { const c = needCategory(a.name); await removeRow('categories', c.id); return `Deleted category “${c.name}”`; }
    case 'set_budget': { const c = needCategory(a.category); await dbUpdate('categories', c.id, { monthly_budget: a.amount || null }); return `${c.name} budget → ${L.inr(a.amount)}`; }
    case 'add_keyword': { const c = needCategory(a.category); const kw = [...new Set([...(c.keywords || []), a.keyword])]; await dbUpdate('categories', c.id, { keywords: kw }); return `“${a.keyword}” will go to ${c.name}`; }
    case 'add_card': await dbInsert('cards', { name: a.name, bank: a.bank || null, last4: a.last4, credit_limit: a.credit_limit, statement_day: a.statement_day, due_day: a.due_day, color: CARD_COLORS[S.cards.length % CARD_COLORS.length] }); return `Added card “${a.name}”`;
    case 'card_payment': { const card = a.card ? resolveCard(a.card) : (S.cards.length === 1 ? S.cards[0] : null); if (!card) throw new Error(S.cards.length ? 'Which card? Mention its name.' : 'Add a credit card first'); await dbInsert('payments', { card_id: card.id, amount: a.amount, paid_on: a.date }); return `Recorded ${L.inr(a.amount)} paid to ${card.name}`; }
    case 'set_salary': await saveProfile({ monthly_salary: a.amount, ...(a.salary_day ? { salary_day: a.salary_day } : {}) }); return `Monthly salary set to ${L.inr(a.amount)}`;
    case 'add_goal': { const g = await createGoal(a); return `Created goal “${g.title}”`; }
    case 'log_goal': { const g = needGoal(a.goal); if (g.goal_type === 'milestone') throw new Error('Milestone goals move by completing milestones'); if (g.goal_type === 'money' && g.money_source !== 'manual') throw new Error(`“${g.title}” updates automatically from your savings`); if (g.goal_type === 'habit' && g.linked_task_id) { const t = S.tasks.find(x => x.id === g.linked_task_id); if (t) return completeTask(t, a.date); } await dbInsert('goalLogs', { goal_id: g.id, amount: a.amount, logged_on: a.date, note: a.note || null }); return `Logged ${g.goal_type === 'money' ? L.inr(a.amount) : a.amount} on “${g.title}”`; }
    case 'add_milestone': { const g = needGoal(a.goal); await dbInsert('milestones', { goal_id: g.id, title: a.milestone, sort: S.milestones.filter(m => m.goal_id === g.id).length }); return `Added milestone “${a.milestone}”`; }
    case 'complete_milestone': { const g = needGoal(a.goal); const m = L.findByName(S.milestones.filter(x => x.goal_id === g.id), a.milestone, 'title'); if (!m) throw new Error(`No milestone “${a.milestone}” in ${g.title}`); await dbUpdate('milestones', m.id, { done: true, done_at: todayISO() }); return `Milestone “${m.title}” done 🎉`; }
    case 'add_task': {
      const dup = S.tasks.find(t => L.norm(t.title) === L.norm(a.title) && t.frequency === a.frequency);
      if (dup) return `“${dup.title}” is already in your ${a.frequency === 'once' ? 'to-dos' : a.frequency + ' tasks'}`;
      await dbInsert('tasks', { title: a.title, frequency: a.frequency, due_date: a.due_date }); return `Added ${a.frequency === 'once' ? 'to-do' : a.frequency + ' task'} “${a.title}”`;
    }
    case 'growth_check': case 'growth_log': case 'growth_measure': return GR.executeAction(a);
    case 'complete_task': return completeTask(needTask(a.task), a.date);
    case 'delete_task': { const t = needTask(a.task); await removeRow('tasks', t.id); return `Deleted “${t.title}”`; }
    default: throw new Error('Unsupported action');
  }
}
async function confirmPending(pid) {
  const p = S.pending[pid]; if (!p || p.status !== 'pending') return;
  p.status = 'running'; render(); const out = [];
  for (const a of p.actions) { try { out.push('✓ ' + await executeAction(a)); } catch (e) { out.push('✗ ' + friendlyError(e)); } }
  p.status = 'done'; p.result = out.join('\n'); saveChat(); render();
  toast(out.some(x => x.startsWith('✗')) ? 'Finished with some issues' : 'Saved ✦');
}

// ---------- events ----------
function shiftMonth(n) { const d = new Date(S.year, S.month + n, 1); S.year = d.getFullYear(); S.month = d.getMonth(); render(); }
async function guarded(fn) { try { await fn(); } catch (e) { console.error(e); toast(friendlyError(e), true); render(); } }

document.addEventListener('click', e => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { e.preventDefault(); closeModal(); go(nav.dataset.nav); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (el.tagName === 'A') e.preventDefault();
  switch (act) {
    case 'modal-close': closeModal(); break;
    case 'open-drawer': openDrawer(); break;
    case 'close-drawer': closeDrawer(); break;
    case 'prev-month': if (S.page === 'reports') { S.year--; render(); } else shiftMonth(-1); break;
    case 'next-month': if (S.page === 'reports') { S.year++; render(); } else shiftMonth(1); break;
    case 'this-month': S.year = new Date().getFullYear(); S.month = new Date().getMonth(); render(); break;
    case 'pick-month': S.month = +el.dataset.m; render(); break;
    case 'report-month': S.month = +el.dataset.m; go('overview'); break;
    case 'report-cat': S.month = +el.dataset.m; S.filters = { category: id, type: '', payment: '', q: '' }; go('money'); break;
    case 'drill-cat': S.filters = { category: id || '__none', type: '', payment: '', q: '' }; go('money'); break;
    case 'filter-cat': S.filters.category = S.filters.category === id ? '' : id; render(); break;
    case 'clear-filters': S.filters = { category: '', type: '', payment: '', q: '' }; render(); break;
    case 'tx-add': openModal(el.dataset.type === 'income' ? 'Add income' : 'Add expense', txForm(null, el.dataset.type)); break;
    case 'tx-edit': { const t = S.transactions.find(x => x.id === id); if (t) openModal('Edit transaction', txForm(t)); break; }
    case 'tx-kind': { const form = el.closest('form'); const d = formData(form); const t = S.transactions.find(x => x.id === d.id); openModal(document.getElementById('modal-title').textContent, txForm({ ...(t || {}), id: d.id || undefined, amount: d.amount, description: d.description, txn_date: d.txn_date, notes: d.notes, type: el.dataset.kind, category_id: null, payment_method: el.dataset.kind === 'income' ? 'Bank transfer' : 'UPI' }, el.dataset.kind)); break; }
    case 'tx-del': if (confirm('Delete this transaction?')) guarded(async () => { await removeRow('transactions', id); toast('Deleted'); render(); }); break;
    case 'salary-quick': guarded(async () => {
      const c = resolveCategory('Salary', 'income', 'salary'); const day = Math.min(S.profile?.salary_day || new Date().getDate(), new Date().getDate());
      await dbInsert('transactions', { txn_date: L.toISO(new Date(S.year, S.month, day)), type: 'income', amount: S.profile.monthly_salary, description: 'Salary', category_id: c ? c.id : null, payment_method: 'Bank transfer', source: 'manual' });
      toast('Salary recorded 💼'); render();
    }); break;
    case 'chip': sendChat(el.dataset.text); break;
    case 'chat-clear': S.chat = []; S.pending = {}; saveChat(); render(); break;
    case 'ai-confirm': guarded(() => confirmPending(el.dataset.pid)); break;
    case 'ai-cancel': { const p = S.pending[el.dataset.pid]; if (p) { p.status = 'cancelled'; saveChat(); render(); } break; }
    case 'goal-filter': S.goalFilter = el.dataset.f; render(); break;
    case 'goal-add': openModal('New goal', goalForm()); break;
    case 'goal-edit': { const g = S.goals.find(x => x.id === id); if (g) openModal('Edit goal', goalForm(g)); break; }
    case 'goal-detail': { const g = S.goals.find(x => x.id === id); if (g) openModal(g.title, goalDetail(g), true); break; }
    case 'goal-del': { const g = S.goals.find(x => x.id === id); if (g && confirm(`Delete goal “${g.title}” and its history?`)) guarded(async () => { await removeRow('goals', id); closeModal(); toast('Goal deleted'); render(); }); break; }
    case 'goal-plus': guarded(async () => { const g = S.goals.find(x => x.id === id); await dbInsert('goalLogs', { goal_id: id, amount: 1, logged_on: todayISO() }); toast(`+1 on ${g.title}`); render(); }); break;
    case 'goal-log': { const g = S.goals.find(x => x.id === id); if (g) openModal(`Log progress · ${g.title}`, `<form data-form="log"><input type="hidden" name="goal_id" value="${g.id}"><div class="grid-2"><div class="field"><label>${g.goal_type === 'money' ? 'AMOUNT (₹)' : 'AMOUNT' + (g.unit ? ' (' + esc(g.unit.toUpperCase()) + ')' : '')}</label><input class="input" name="amount" inputmode="decimal" required placeholder="Use a negative number to correct"></div><div class="field"><label>DATE</label><input class="input" type="date" name="logged_on" value="${todayISO()}" required></div></div><div class="field"><label>NOTE</label><input class="input" name="note" maxlength="200"></div><div class="form-error"></div><button class="btn primary block">Log progress</button></form>`); break; }
    case 'log-del': guarded(async () => { await removeRow('goalLogs', id); const g = S.goals.find(x => x.id === el.dataset.goal); if (g) openModal(g.title, goalDetail(g), true); render(); }); break;
    case 'ms-toggle': guarded(async () => { const m = S.milestones.find(x => x.id === id); const done = !m.done; await dbUpdate('milestones', id, { done, done_at: done ? todayISO() : null }); if (done) toast('Milestone reached 🎉'); const d = document.getElementById('modal'); if (d.open) { const g = S.goals.find(x => x.id === m.goal_id); if (g) openModal(g.title, goalDetail(g), true); } render(); }); break;
    case 'ms-del': guarded(async () => { const m = S.milestones.find(x => x.id === id); await removeRow('milestones', id); const g = S.goals.find(x => x.id === m.goal_id); if (g) openModal(g.title, goalDetail(g), true); render(); }); break;
    case 'reward-claim': guarded(async () => { await dbUpdate('goals', id, { reward_claimed: true }); toast('Enjoy your reward! 🎁'); render(); }); break;
    case 'task-tab': S.taskTab = el.dataset.t; render(); break;
    case 'task-toggle': guarded(async () => {
      const t = S.tasks.find(x => x.id === id); const key = L.taskPeriodKey(t, today());
      const existing = t.frequency === 'once' ? S.completions.filter(c => c.task_id === id) : S.completions.filter(c => c.task_id === id && c.done_on === key);
      if (existing.length) { for (const c of existing) await removeRow('completions', c.id); } else { await dbInsert('completions', { task_id: id, done_on: key }); }
      render();
    }); break;
    case 'task-del': { const t = S.tasks.find(x => x.id === id); if (t && confirm(`Delete “${t.title}”?`)) guarded(async () => { await removeRow('tasks', id); render(); }); break; }
    case 'card-add': openModal('Add credit card', cardForm()); break;
    case 'card-edit': { const c = cardById(id); if (c) openModal('Edit card', cardForm(c)); break; }
    case 'card-del': { const c = cardById(id); if (c && confirm(`Delete “${c.name}”? Its transactions stay but are unlinked.`)) guarded(async () => { await removeRow('cards', id); render(); }); break; }
    case 'card-pay': if (!S.cards.length) toast('Add a card first', true); else openModal('Record card payment', payForm(id)); break;
    case 'pay-del': if (confirm('Delete this payment?')) guarded(async () => { await removeRow('payments', id); render(); }); break;
    case 'cat-add': openModal('New category', catForm()); break;
    case 'cat-edit': { const c = catById(id); if (c) openModal('Edit category', catForm(c)); break; }
    case 'cat-del': { const c = catById(id); if (c && confirm(`Delete “${c.name}”? Its transactions become Uncategorised.`)) guarded(async () => { await removeRow('categories', id); render(); }); break; }
    case 'theme': localStorage.setItem(THEME_KEY, el.dataset.t); applyTheme(); render(); break;
    case 'copy-link': { const v = setupLink(); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Link copied — send it to your phone'), () => { prompt('Copy this link:', v); }); break; }
    case 'ai-test': guarded(async () => { toast('Testing AI…'); try { const r = await callAI('how much did I spend this month?'); S.aiMode = 'ai'; toast(`AI connected ✦ ${r.model || ''}`); } catch (err) { S.aiMode = 'rules'; toast('AI not reachable: ' + err.message, true); } }); break;
    case 'export-xlsx': guarded(async () => { toast('Building your Excel workbook…'); await exportWorkbook(S, S.year); toast('Excel downloaded ✦'); }); break;
    case 'export-json': {
      const data = { app: 'MONO', version: VERSION, exported_at: new Date().toISOString(), profile: S.profile, ...Object.fromEntries(Object.keys(TABLES).map(k => [k, S[k]])), growth: GR.backup() };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); const a = document.createElement('a');
      a.href = url; a.download = `MONO-backup-${todayISO()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000); toast('Backup downloaded'); break;
    }
    case 'sign-out': guarded(async () => { await sb.auth.signOut(); }); break;
    case 'reset-config': if (confirm('Disconnect this device from your database? You can reconnect any time.')) { localStorage.removeItem(CFG_KEY); (sb ? sb.auth.signOut().catch(() => {}) : Promise.resolve()).finally(() => location.reload()); } break;
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.filter) { S.filters[el.dataset.filter] = el.value; render(); return; }
  const a = el.dataset.actChange;
  if (a === 'pm') { const f = document.getElementById('card-field'); if (f) f.classList.toggle('hidden', el.value !== 'Credit card'); }
  if (a === 'goal-type') {
    const t = el.value; const show = (id, on) => document.getElementById(id)?.classList.toggle('hidden', !on);
    show('gf-target', t !== 'milestone'); show('gf-unit', t === 'count' || t === 'habit'); show('gf-source', t === 'money'); show('gf-task', t === 'habit'); show('gf-ms', t === 'milestone');
    const u = el.form.querySelector('[name=unit]'); if (u && t === 'habit' && !u.value) u.value = 'days';
  }
  if (a === 'goal-period') { document.getElementById('gf-month')?.classList.toggle('hidden', el.value !== 'monthly'); document.getElementById('gf-parent')?.classList.toggle('hidden', el.value !== 'monthly' || !S.goals.some(g => g.period === 'yearly')); }
});
let searchTimer;
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.filter === 'q') { clearTimeout(searchTimer); searchTimer = setTimeout(() => { S.filters.q = el.value; const pos = el.selectionStart; render(); const n = document.querySelector('[data-filter="q"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { /* ignore */ } } }, 250); }
});

document.addEventListener('submit', e => {
  const form = e.target.closest('form[data-form]'); if (!form) return;
  e.preventDefault(); const kind = form.dataset.form; const d = formData(form); formError(form, '');
  const run = async fn => { setBusy(form, true); try { await fn(); } catch (err) { formError(form, friendlyError(err)); } finally { setBusy(form, false); } };
  switch (kind) {
    case 'setup': {
      const url = d.url.replace(/\/+$/, '').replace(/\/rest\/v1$/, ''); const key = d.key;
      if (!validUrl(url)) return formError(form, 'That does not look like a valid https:// URL.');
      if (/service_role|sb_secret_/i.test(key)) return formError(form, 'This looks like a SECRET key. Use the anon / publishable key instead.');
      if (key.length < 20) return formError(form, 'That key looks too short.');
      saveConfig(url, key); location.reload(); break;
    }
    case 'login': run(async () => { const { error } = await sb.auth.signInWithPassword({ email: d.email, password: d.password }); if (error) throw new Error(/invalid/i.test(error.message) ? 'Incorrect email or password.' : error.message); }); break;
    case 'chat': { const inp = form.querySelector('input'); const v = inp.value; inp.value = ''; sendChat(v); break; }
    case 'tx': run(async () => {
      const amount = L.num(d.amount); if (!(amount > 0 && amount < 1e9)) throw new Error('Enter a valid amount.');
      if (!L.isISODate(d.txn_date)) throw new Error('Pick a valid date.');
      const cat = d.category_id ? catById(d.category_id) : resolveCategory('', d.type, d.description);
      const row = { txn_date: d.txn_date, type: d.type, amount: L.round2(amount), description: d.description || (cat ? cat.name : d.type === 'income' ? 'Income' : 'Expense'), category_id: cat ? cat.id : null, payment_method: d.payment_method, card_id: d.payment_method === 'Credit card' && d.card_id ? d.card_id : null, notes: d.notes || null };
      if (d.id) await dbUpdate('transactions', d.id, row); else await dbInsert('transactions', { ...row, source: 'manual' });
      closeModal(); toast(d.id ? 'Updated' : `Saved → ${cat ? cat.name : 'Uncategorised'}`); render();
    }); break;
    case 'goal': run(async () => {
      const type = d.goal_type; const target = L.num(d.target); const year = parseInt(d.year, 10);
      if (!d.title) throw new Error('Give your goal a name.');
      if (type !== 'milestone' && !(target > 0)) throw new Error('Enter a target greater than zero.');
      if (!(year >= 2000 && year <= 2100)) throw new Error('Enter a valid year.');
      if (d.id) {
        await dbUpdate('goals', d.id, { title: d.title, period: d.period, year, month: d.period === 'monthly' ? +d.month : null, target: type === 'milestone' ? null : L.round2(target), unit: d.unit || null, money_source: type === 'money' ? d.money_source : null, reward: d.reward || null, linked_task_id: type === 'habit' ? (d.linked_task_id || null) : null, parent_goal_id: d.period === 'monthly' ? (d.parent_goal_id || null) : null });
      } else {
        const task = d.linked_task_id ? S.tasks.find(t => t.id === d.linked_task_id) : null;
        const g = await createGoal({ title: d.title, goal_type: type, period: d.period, year, month: +d.month || null, target: L.round2(target), unit: d.unit, money_source: d.money_source || 'savings', reward: d.reward, milestones: String(d.milestones || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 30), linked_task: task ? task.title : '', parent_goal: '' });
        if (d.parent_goal_id && d.period === 'monthly') await dbUpdate('goals', g.id, { parent_goal_id: d.parent_goal_id });
      }
      closeModal(); toast(d.id ? 'Goal updated' : 'Goal created ◎'); render();
    }); break;
    case 'log': run(async () => { const amt = L.num(d.amount); if (!Number.isFinite(amt) || amt === 0) throw new Error('Enter a non-zero amount.'); await dbInsert('goalLogs', { goal_id: d.goal_id, amount: L.round2(amt), logged_on: d.logged_on, note: d.note || null }); closeModal(); toast('Progress logged'); render(); }); break;
    case 'ms-add': run(async () => { await dbInsert('milestones', { goal_id: d.goal_id, title: d.title, sort: S.milestones.filter(m => m.goal_id === d.goal_id).length }); const g = S.goals.find(x => x.id === d.goal_id); openModal(g.title, goalDetail(g), true); render(); }); break;
    case 'task': run(async () => { await dbInsert('tasks', { title: d.title, frequency: d.frequency, due_date: d.due_date || null }); render(); }); break;
    case 'card': run(async () => {
      if (d.last4 && !/^\d{4}$/.test(d.last4)) throw new Error('Last 4 digits must be exactly 4 numbers.');
      const lim = d.credit_limit ? L.num(d.credit_limit) : null; if (d.credit_limit && !(lim >= 0)) throw new Error('Enter a valid credit limit.');
      const day = v => { if (!v) return null; const n = parseInt(v, 10); if (!(n >= 1 && n <= 31)) throw new Error('Days must be between 1 and 31.'); return n; };
      const row = { name: d.name, bank: d.bank || null, last4: d.last4 || null, credit_limit: lim, statement_day: day(d.statement_day), due_day: day(d.due_day), color: d.color || CARD_COLORS[0] };
      if (d.id) await dbUpdate('cards', d.id, row); else await dbInsert('cards', row); closeModal(); toast('Card saved 💳'); render();
    }); break;
    case 'pay': run(async () => { const amt = L.num(d.amount); if (!(amt > 0)) throw new Error('Enter a valid amount.'); await dbInsert('payments', { card_id: d.card_id, amount: L.round2(amt), paid_on: d.paid_on, note: d.note || null }); closeModal(); toast('Payment recorded'); render(); }); break;
    case 'cat': run(async () => {
      const budget = d.monthly_budget ? L.num(d.monthly_budget) : null; if (d.monthly_budget && !(budget >= 0)) throw new Error('Enter a valid budget.');
      const row = { name: d.name, icon: d.icon || '◈', kind: d.kind, monthly_budget: budget, keywords: String(d.keywords || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean).slice(0, 50), color: d.color };
      if (d.id) await dbUpdate('categories', d.id, row); else await dbInsert('categories', row); closeModal(); toast('Category saved'); render();
    }); break;
    case 'profile': run(async () => {
      const sal = d.monthly_salary ? L.num(d.monthly_salary) : null; if (d.monthly_salary && !(sal >= 0)) throw new Error('Enter a valid salary.');
      const day = d.salary_day ? parseInt(d.salary_day, 10) : null; if (d.salary_day && !(day >= 1 && day <= 31)) throw new Error('Salary day must be 1–31.');
      await saveProfile({ display_name: d.display_name || null, monthly_salary: sal, salary_day: day }); toast('Profile saved'); render();
    }); break;
  }
});
document.getElementById('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

// ---------- boot ----------
async function startApp(session) {
  S.user = session.user;
  root().innerHTML = '<div class="boot"><div><div class="spinner"></div>Syncing your data…</div></div>';
  try { await loadAll(); } catch (e) { console.error(e); root().innerHTML = `<div class="boot"><div class="card pad" style="max-width:460px;text-align:center"><div class="empty"><span class="big">⚠️</span><b>Couldn't load your data</b><br>${esc(friendlyError(e))}<br><br><button class="btn primary" onclick="location.reload()">Try again</button> <button class="btn" data-act="reset-config">Change connection</button></div></div></div>`; return; }
  loadChat(); renderShell(); render();
}
async function boot() {
  applyTheme(); readSetupHash();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
  const cfg = getConfig(); if (!cfg) { renderSetup(); return; }
  let mod; try { mod = await loadSupabase(); } catch (e) { root().innerHTML = `<div class="boot"><div class="card pad" style="max-width:420px;text-align:center">${esc(e.message)}<br><br><button class="btn primary" onclick="location.reload()">Retry</button></div></div>`; return; }
  try { sb = mod.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'mono-auth' } }); }
  catch (e) { renderSetup('Invalid connection details: ' + e.message); return; }
  let started = false;
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session) { started = false; S.user = null; S.loaded = false; renderLogin(); return; }
    if (!started && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) { started = true; setTimeout(() => startApp(session), 0); }
    else if (session) S.user = session.user;
  });
  const { data, error } = await sb.auth.getSession();
  if (error || !data.session) { if (!started) renderLogin(error ? friendlyError(error) : ''); }
}
GR.initGrowth({ sb: () => sb, userId: () => S.user?.id, toast, friendlyError, render, icon, metric, go, page: () => S.page });
boot();
