// MONO — pure business logic (no DOM, no network). Safe to unit-test.
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const MONTHS_SHORT = MONTHS.map(m => m.slice(0, 3));
export const PAYMENT_METHODS = ['UPI','Cash','Debit card','Credit card','Bank transfer','Other'];
export const GOAL_TYPES = { money: 'Money', count: 'Count', milestone: 'Milestone', habit: 'Habit' };
export const PALETTE = ['#13A894','#6B86DB','#F2B36B','#F18B7B','#8E7CE0','#5BB8E8','#E86A8E','#3F8F88','#C98BD8','#E7AD58','#7A8CA3','#2E9E6A','#4FC3A1','#B4C0CC'];

export const DEFAULT_CATEGORIES = [
  { name: 'Food & dining', kind: 'expense', color: '#13A894', icon: '🍽️', keywords: ['swiggy','zomato','restaurant','cafe','coffee','lunch','dinner','breakfast','pizza','burger','food','tea','snacks','biryani','dining'] },
  { name: 'Groceries', kind: 'expense', color: '#4FC3A1', icon: '🛒', keywords: ['grocery','groceries','bigbasket','blinkit','zepto','dmart','vegetables','fruits','milk','supermarket','instamart'] },
  { name: 'Housing & rent', kind: 'expense', color: '#6B86DB', icon: '🏠', keywords: ['rent','maintenance','society','house rent'] },
  { name: 'Bills & utilities', kind: 'expense', color: '#8E7CE0', icon: '💡', keywords: ['electricity','water bill','internet','wifi','broadband','recharge','mobile bill','phone bill','gas','dth','bill'] },
  { name: 'Transport', kind: 'expense', color: '#F18B7B', icon: '🚕', keywords: ['uber','ola','rapido','petrol','diesel','fuel','cab','bus','metro','auto','train','parking','toll'] },
  { name: 'Shopping', kind: 'expense', color: '#F2B36B', icon: '🛍️', keywords: ['amazon','flipkart','myntra','ajio','clothes','shoes','shopping','meesho','electronics'] },
  { name: 'Health & fitness', kind: 'expense', color: '#E86A8E', icon: '💊', keywords: ['doctor','medicine','medicines','pharmacy','hospital','apollo','gym','medical','clinic'] },
  { name: 'Entertainment', kind: 'expense', color: '#5BB8E8', icon: '🎬', keywords: ['movie','netflix','prime','hotstar','spotify','cinema','pvr','game','concert'] },
  { name: 'Education', kind: 'expense', color: '#3F8F88', icon: '📚', keywords: ['course','udemy','coursera','book','books','tuition','exam','certification'] },
  { name: 'Travel', kind: 'expense', color: '#C98BD8', icon: '✈️', keywords: ['flight','hotel','trip','travel','irctc','makemytrip','goibibo','vacation'] },
  { name: 'Family & gifts', kind: 'expense', color: '#E7AD58', icon: '🎁', keywords: ['family','gift','parents','wedding','donation'] },
  { name: 'EMI & insurance', kind: 'expense', color: '#7A8CA3', icon: '🏦', keywords: ['emi','loan','insurance','premium'] },
  { name: 'Investments', kind: 'expense', color: '#2E9E6A', icon: '📈', keywords: ['sip','mutual fund','stocks','investment','fd','ppf','nps'] },
  { name: 'Other', kind: 'expense', color: '#B4C0CC', icon: '◈', keywords: [] },
  { name: 'Salary', kind: 'income', color: '#0E9F91', icon: '💼', keywords: ['salary','payroll'] },
  { name: 'Other income', kind: 'income', color: '#6FCF97', icon: '✨', keywords: ['bonus','refund','interest','cashback','dividend','freelance'] },
];

// ---------- dates ----------
export const pad2 = n => String(n).padStart(2, '0');
export const toISO = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export function fromISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}
export const isISODate = s => !!fromISO(s);
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const daysInMonth = (y, m0) => new Date(y, m0 + 1, 0).getDate();
export const monthPrefix = (y, m0) => `${y}-${pad2(m0 + 1)}-`;
export const dayDiff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
export function prettyDate(iso, withYear = true) {
  const d = fromISO(iso); if (!d) return iso || '';
  return `${pad2(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}${withYear ? ' ' + d.getFullYear() : ''}`;
}
function clampDay(y, m0, d) { return new Date(y, m0, Math.min(d, daysInMonth(y, m0))); }

// ---------- numbers ----------
export const round2 = n => Math.round(n * 100) / 100;
export function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  const s = String(v ?? '').trim().replace(/^(rs\.?|inr|₹)\s*/i, '').replace(/[₹,\s]/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return parseFloat(s);
}
const inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
export function inr(n) { n = Number(n) || 0; return (n < 0 ? '−' : '') + '₹' + inrFmt.format(Math.abs(round2(n))); }
function short1(x) { return String(Math.round(x * 10) / 10); }
export function inrShort(n) {
  n = Number(n) || 0; const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e7) return `${s}₹${short1(a / 1e7)}Cr`;
  if (a >= 1e5) return `${s}₹${short1(a / 1e5)}L`;
  if (a >= 1e3) return `${s}₹${short1(a / 1e3)}k`;
  return `${s}₹${short1(a)}`;
}
export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function norm(s) { return String(s ?? '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').replace(/\s+/g, ' ').trim(); }
const sum = arr => round2(arr.reduce((s, x) => s + (Number(x) || 0), 0));

// ---------- lookup ----------
export function findByName(list, name, key = 'name') {
  const n = norm(name); if (!n || !Array.isArray(list)) return null;
  let hit = list.find(x => norm(x[key]) === n); if (hit) return hit;
  hit = list.find(x => { const v = norm(x[key]); return v && (v.includes(n) || (n.includes(v) && v.length >= 3)); }); if (hit) return hit;
  const toks = new Set(n.split(' ').filter(w => w.length > 2));
  let best = null, score = 0;
  for (const x of list) { const s = norm(x[key]).split(' ').filter(w => toks.has(w)).length; if (s > score) { score = s; best = x; } }
  return best;
}
export function guessCategory(text, categories, kind = 'expense') {
  const t = ' ' + norm(text) + ' '; let best = null, bestLen = 0;
  for (const c of categories || []) {
    if (c.kind !== kind) continue;
    const words = [...(c.keywords || []), c.name];
    for (const k of words) { const kn = norm(k); if (kn && t.includes(' ' + kn + ' ') && kn.length > bestLen) { best = c; bestLen = kn.length; } }
  }
  return best;
}
export function fallbackCategory(categories, kind = 'expense') {
  return findByName((categories || []).filter(c => c.kind === kind), kind === 'income' ? 'Other income' : 'Other') || (categories || []).find(c => c.kind === kind) || null;
}

// ---------- money calculations ----------
export const inMonth = (txs, y, m0) => { const p = monthPrefix(y, m0); return (txs || []).filter(t => String(t.txn_date).startsWith(p)); };
export const inYear = (txs, y) => (txs || []).filter(t => String(t.txn_date).startsWith(y + '-'));
export function totals(txs) {
  let income = 0, expense = 0, credit = 0;
  for (const t of txs || []) {
    const a = Number(t.amount) || 0;
    if (t.type === 'income') income += a; else { expense += a; if (t.payment_method === 'Credit card') credit += a; }
  }
  income = round2(income); expense = round2(expense);
  return { income, expense, net: round2(income - expense), credit: round2(credit), rate: income > 0 ? (income - expense) / income * 100 : null, count: (txs || []).length };
}
export function byCategory(txs, categories, type = 'expense') {
  const map = new Map(); let total = 0;
  for (const t of txs || []) {
    if (t.type !== type) continue;
    const a = Number(t.amount) || 0; total += a;
    map.set(t.category_id || null, (map.get(t.category_id || null) || 0) + a);
  }
  const out = [];
  for (const [id, amount] of map) {
    const c = (categories || []).find(x => x.id === id);
    out.push({ id, name: c ? c.name : 'Uncategorised', color: c ? c.color : '#B4C0CC', icon: c ? c.icon : '◈', budget: c ? c.monthly_budget : null, amount: round2(amount), pct: total ? amount / total * 100 : 0 });
  }
  return out.sort((a, b) => b.amount - a.amount);
}
export function monthlySeries(txs, y) { return MONTHS.map((_, i) => totals(inMonth(txs, y, i))); }
export function dailySeries(txs, y, m0) {
  const days = Array(daysInMonth(y, m0)).fill(0);
  for (const t of inMonth(txs, y, m0)) if (t.type === 'expense') { const d = fromISO(t.txn_date); if (d) days[d.getDate() - 1] += Number(t.amount) || 0; }
  return days.map(round2);
}
export const pctChange = (cur, prev) => (!prev ? null : (cur - prev) / Math.abs(prev) * 100);

// ---------- credit cards ----------
export function cardCycle(card, today) {
  const S = Number(card.statement_day); if (!S) return null;
  let last = clampDay(today.getFullYear(), today.getMonth(), S);
  if (last > startOfDay(today)) last = clampDay(today.getFullYear(), today.getMonth() - 1, S);
  const next = clampDay(last.getFullYear(), last.getMonth() + 1, S);
  let due = null; const D = Number(card.due_day);
  if (D) {
    const dueFor = st => clampDay(st.getFullYear(), D > S ? st.getMonth() : st.getMonth() + 1, D);
    due = dueFor(last); if (due < startOfDay(today)) due = dueFor(next);
  }
  return { lastStatement: last, nextStatement: next, cycleStart: addDays(last, 1), due };
}
export function cardSummary(card, txs, payments, today) {
  const spent = (txs || []).filter(t => t.card_id === card.id && t.type === 'expense');
  const paid = (payments || []).filter(p => p.card_id === card.id);
  const cycle = cardCycle(card, today);
  const cycleStartISO = cycle ? toISO(cycle.cycleStart) : monthPrefix(today.getFullYear(), today.getMonth()) + '01';
  const cycleSpend = sum(spent.filter(t => t.txn_date >= cycleStartISO && t.txn_date <= toISO(today)).map(t => t.amount));
  const outstanding = round2(sum(spent.map(t => t.amount)) - sum(paid.map(p => p.amount)));
  const limit = Number(card.credit_limit) || 0;
  return { cycle, cycleSpend, outstanding, limit, utilization: limit ? Math.max(0, outstanding) / limit * 100 : null, totalSpent: sum(spent.map(t => t.amount)), totalPaid: sum(paid.map(p => p.amount)) };
}

// ---------- goals ----------
export function goalRange(g) {
  if (g.period === 'monthly') return { start: new Date(g.year, g.month - 1, 1), end: new Date(g.year, g.month, 0) };
  return { start: new Date(g.year, 0, 1), end: new Date(g.year, 11, 31) };
}
function goalLogsFor(g, ctx) {
  const ids = new Set([g.id, ...(ctx.goals || []).filter(x => x.parent_goal_id === g.id).map(x => x.id)]);
  return (ctx.goalLogs || []).filter(l => ids.has(l.goal_id));
}
export function goalTarget(g, ctx) {
  if (g.goal_type === 'milestone') return (ctx.milestones || []).filter(m => m.goal_id === g.id).length;
  return Number(g.target) || 0;
}
export function goalCurrent(g, ctx) {
  const { start, end } = goalRange(g); const s = toISO(start), e = toISO(end);
  const within = d => d >= s && d <= e;
  switch (g.goal_type) {
    case 'money':
      if ((g.money_source || 'savings') === 'savings') return totals((ctx.transactions || []).filter(t => within(t.txn_date))).net;
      return sum(goalLogsFor(g, ctx).map(l => l.amount));
    case 'count': return sum(goalLogsFor(g, ctx).map(l => l.amount));
    case 'milestone': return (ctx.milestones || []).filter(m => m.goal_id === g.id && m.done).length;
    case 'habit':
      if (g.linked_task_id) return (ctx.completions || []).filter(c => c.task_id === g.linked_task_id && within(c.done_on)).length;
      return sum(goalLogsFor(g, ctx).map(l => l.amount));
    default: return 0;
  }
}
export const STATUS_TONE = { Completed: 'ok', Ahead: 'ok', 'On track': 'teal', Behind: 'warn', Missed: 'bad', Upcoming: 'muted', 'No target': 'muted', 'Add milestones': 'muted' };
export function goalProgress(g, ctx, today) {
  today = startOfDay(today);
  const target = goalTarget(g, ctx), current = goalCurrent(g, ctx);
  const pct = target > 0 ? current / target * 100 : 0;
  const { start, end } = goalRange(g);
  const totalDays = dayDiff(start, end) + 1;
  const expected = today < start ? 0 : today > end ? 100 : (dayDiff(start, today) + 1) / totalDays * 100;
  let status;
  if (target <= 0) status = g.goal_type === 'milestone' ? 'Add milestones' : 'No target';
  else if (pct >= 100) status = 'Completed';
  else if (today < start) status = 'Upcoming';
  else if (today > end) status = 'Missed';
  else { const d = pct - expected; status = d > 5 ? 'Ahead' : d >= -5 ? 'On track' : 'Behind'; }
  return {
    current: round2(current), target, pct, bar: Math.max(0, Math.min(100, pct)), expected, status, tone: STATUS_TONE[status] || 'muted',
    daysLeft: Math.max(0, dayDiff(today < start ? start : today, end)), rewardUnlocked: !!g.reward && target > 0 && pct >= 100,
    milestonesReached: [25, 50, 75].filter(x => pct >= x),
  };
}
export function goalMonthly(g, ctx) {
  const y = g.year; const out = Array(12).fill(0);
  if (g.goal_type === 'money' && (g.money_source || 'savings') === 'savings') return monthlySeries(ctx.transactions, y).map(t => t.net);
  if (g.goal_type === 'milestone') { for (const m of ctx.milestones || []) if (m.goal_id === g.id && m.done && String(m.done_at).startsWith(y + '-')) out[+m.done_at.slice(5, 7) - 1]++; return out; }
  if (g.goal_type === 'habit' && g.linked_task_id) { for (const c of ctx.completions || []) if (c.task_id === g.linked_task_id && String(c.done_on).startsWith(y + '-')) out[+c.done_on.slice(5, 7) - 1]++; return out; }
  for (const l of goalLogsFor(g, ctx)) if (String(l.logged_on).startsWith(y + '-')) out[+l.logged_on.slice(5, 7) - 1] += Number(l.amount) || 0;
  return out.map(round2);
}
export function goalUnitLabel(g) {
  if (g.goal_type === 'money') return '₹';
  if (g.goal_type === 'milestone') return 'milestones';
  if (g.goal_type === 'habit') return g.unit || 'days';
  return g.unit || '';
}
export function fmtGoalValue(g, v) { return g.goal_type === 'money' ? inr(v) : `${round2(v)}${goalUnitLabel(g) ? ' ' + goalUnitLabel(g) : ''}`; }

// ---------- tasks ----------
export function taskPeriodKey(task, today) {
  if (task.frequency === 'daily') return toISO(today);
  if (task.frequency === 'monthly') return toISO(new Date(today.getFullYear(), today.getMonth(), 1));
  return toISO(today);
}
export function isTaskDone(task, completions, today) {
  const mine = (completions || []).filter(c => c.task_id === task.id);
  if (task.frequency === 'once') return mine.length > 0;
  const k = taskPeriodKey(task, today); return mine.some(c => c.done_on === k);
}
export function taskStreak(task, completions, today) {
  if (task.frequency !== 'daily') return 0;
  const set = new Set((completions || []).filter(c => c.task_id === task.id).map(c => c.done_on));
  let d = startOfDay(today); if (!set.has(toISO(d))) d = addDays(d, -1);
  let n = 0; while (set.has(toISO(d)) && n < 3660) { n++; d = addDays(d, -1); }
  return n;
}
export function dayCompletionRatio(tasks, completions, iso) {
  const daily = (tasks || []).filter(t => t.frequency === 'daily' && String(t.created_at || '').slice(0, 10) <= iso);
  if (!daily.length) return null;
  const done = daily.filter(t => (completions || []).some(c => c.task_id === t.id && c.done_on === iso)).length;
  return done / daily.length;
}

// ---------- transaction matching ----------
export function findTransaction(txs, match, categories) {
  match = match || {};
  let list = [...(txs || [])];
  if (match.last) list.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  else list.sort((a, b) => String(b.txn_date).localeCompare(String(a.txn_date)) || String(b.created_at).localeCompare(String(a.created_at)));
  if (match.type) list = list.filter(t => t.type === match.type);
  if (match.date) list = list.filter(t => t.txn_date === match.date);
  if (match.amount) list = list.filter(t => Math.abs(Number(t.amount) - Number(match.amount)) < 0.005);
  if (match.category) { const c = findByName(categories, match.category); if (c) list = list.filter(t => t.category_id === c.id); }
  if (match.description) {
    const n = norm(match.description); const toks = n.split(' ').filter(w => w.length > 1);
    const byDesc = list.filter(t => { const d = norm(t.description); return d.includes(n) || (toks.length && toks.every(w => d.includes(w))); });
    if (byDesc.length) list = byDesc;
    else {
      const c = findByName(categories, match.description);
      list = c ? list.filter(t => t.category_id === c.id) : [];
    }
  }
  return list[0] || null;
}

// ---------- queries ----------
export function answerQuery(q, data) {
  const today = data.today; const all = data.transactions || [];
  const year = q.year || today.getFullYear(); const month = q.month || null;
  const label = month ? `${MONTHS[month - 1]} ${year}` : `${year}`;
  const pick = (y, m) => (m ? inMonth(all, y, m - 1) : inYear(all, y));
  let catLabel = '';
  const filter = txs => {
    let r = txs;
    if (q.category) { const c = findByName(data.categories, q.category); if (c) { r = r.filter(t => t.category_id === c.id); catLabel = ` on ${c.name}`; } else r = null; }
    if (r && q.payment_method) r = r.filter(t => t.payment_method === q.payment_method);
    if (r && q.card) { const c = findByName(data.cards, q.card); r = c ? r.filter(t => t.card_id === c.id) : r.filter(t => t.payment_method === 'Credit card'); }
    return r;
  };
  const txs = filter(pick(year, month));
  if (!txs) return `I couldn't find a category called “${q.category}”.`;
  const t = totals(txs);
  const metric = q.metric || 'expense';
  let text;
  switch (metric) {
    case 'income': text = `Income in ${label}: ${inr(t.income)}.`; break;
    case 'net': case 'savings_rate':
      text = `${label}: income ${inr(t.income)} − expenses ${inr(t.expense)} = ${inr(t.net)} saved${t.rate !== null ? ` (${t.rate.toFixed(1)}% savings rate)` : ''}.`; break;
    case 'credit_card': text = `Credit card spending in ${label}${catLabel}: ${inr(t.credit)}.`; break;
    case 'top_categories': {
      const top = byCategory(txs, data.categories).slice(0, 5);
      text = top.length ? `Top spending in ${label}:\n` + top.map((c, i) => `${i + 1}. ${c.name} — ${inr(c.amount)} (${c.pct.toFixed(0)}%)`).join('\n') : `No expenses recorded in ${label}.`; break;
    }
    case 'summary': {
      const top = byCategory(txs, data.categories).slice(0, 3);
      text = `${label} summary\nIncome: ${inr(t.income)}\nExpenses: ${inr(t.expense)}\nSaved: ${inr(t.net)}${t.rate !== null ? ` (${t.rate.toFixed(1)}%)` : ''}\nCredit card: ${inr(t.credit)}` + (top.length ? `\nTop categories: ${top.map(c => `${c.name} ${inrShort(c.amount)}`).join(', ')}` : ''); break;
    }
    default: {
      const n = txs.filter(x => x.type === 'expense').length;
      text = `You spent ${inr(t.expense)}${catLabel} in ${label} across ${n} transaction${n === 1 ? '' : 's'}.`;
    }
  }
  if (q.compare_year) {
    const other = filter(pick(q.compare_year, q.compare_month || null));
    if (other) {
      const o = totals(other); const key = metric === 'income' ? 'income' : (metric === 'net' || metric === 'savings_rate') ? 'net' : metric === 'credit_card' ? 'credit' : 'expense';
      const ol = q.compare_month ? `${MONTHS[q.compare_month - 1]} ${q.compare_year}` : `${q.compare_year}`;
      const diff = t[key] - o[key];
      text += `\nCompared with ${ol} (${inr(o[key])}): ${diff === 0 ? 'no change' : (diff > 0 ? '▲ ' : '▼ ') + inr(Math.abs(diff))}.`;
    }
  }
  return text;
}

// ---------- action validation (used for both Gemini and rule-based output) ----------
const ACTION_TYPES = ['add_transaction','edit_transaction','delete_transaction','add_category','rename_category','delete_category','set_budget','add_keyword','add_card','card_payment','set_salary','add_goal','log_goal','add_milestone','complete_milestone','add_task','complete_task','delete_task','query'];
const str = (v, max = 150) => (typeof v === 'string' || typeof v === 'number') ? String(v).trim().slice(0, max) : '';
const posNum = v => { const n = num(v); return Number.isFinite(n) && n > 0 && n < 1e9 ? round2(n) : null; };
const intIn = (v, lo, hi) => { const n = Math.round(num(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const dateOr = (v, fallback) => (isISODate(v) ? v : fallback);
export function normPayment(v, hasCard) {
  const s = norm(v);
  const hit = PAYMENT_METHODS.find(p => norm(p) === s);
  if (hit) return hit;
  if (/credit/.test(s)) return 'Credit card';
  if (/debit/.test(s)) return 'Debit card';
  if (/cash/.test(s)) return 'Cash';
  if (/upi|gpay|google pay|phonepe|paytm/.test(s)) return 'UPI';
  if (/bank|neft|imps|transfer|net ?banking/.test(s)) return 'Bank transfer';
  return hasCard ? 'Credit card' : 'UPI';
}
function normMatch(m, todayISO) {
  m = m && typeof m === 'object' ? m : {};
  const out = {};
  if (m.last === true) out.last = true;
  if (str(m.description)) out.description = str(m.description, 100);
  if (posNum(m.amount)) out.amount = posNum(m.amount);
  if (isISODate(m.date)) out.date = m.date;
  if (str(m.category)) out.category = str(m.category, 50);
  if (m.type === 'income' || m.type === 'expense') out.type = m.type;
  if (!Object.keys(out).length) out.last = true;
  return out;
}
export function normalizeActions(raw, today) {
  const todayISO = toISO(today); const actions = []; const errors = [];
  for (const a of Array.isArray(raw) ? raw.slice(0, 10) : []) {
    if (!a || typeof a !== 'object' || !ACTION_TYPES.includes(a.type)) { errors.push('Skipped an unsupported action.'); continue; }
    const t = a.type; let x = null;
    switch (t) {
      case 'add_transaction': {
        const amount = posNum(a.amount); if (!amount) { errors.push('An entry had no valid amount.'); break; }
        const card = str(a.card, 60);
        x = { type: t, txn_type: a.txn_type === 'income' || a.kind === 'income' || a.transaction_type === 'income' ? 'income' : 'expense', amount, description: str(a.description, 200) || 'Expense', category: str(a.category, 50), payment_method: normPayment(a.payment_method, !!card), card, date: dateOr(a.date, todayISO), notes: str(a.notes, 500) };
        if (x.txn_type === 'income' && x.description === 'Expense') x.description = 'Income';
        break;
      }
      case 'edit_transaction': {
        const c = a.changes && typeof a.changes === 'object' ? a.changes : {}; const ch = {};
        if (posNum(c.amount)) ch.amount = posNum(c.amount);
        if (str(c.description)) ch.description = str(c.description, 200);
        if (str(c.category)) ch.category = str(c.category, 50);
        if (str(c.payment_method)) ch.payment_method = normPayment(c.payment_method, !!str(c.card));
        if (str(c.card)) ch.card = str(c.card, 60);
        if (isISODate(c.date)) ch.date = c.date;
        if (c.type === 'income' || c.type === 'expense') ch.txn_type = c.type;
        if (!Object.keys(ch).length) { errors.push('An edit had nothing to change.'); break; }
        x = { type: t, match: normMatch(a.match, todayISO), changes: ch }; break;
      }
      case 'delete_transaction': x = { type: t, match: normMatch(a.match, todayISO) }; break;
      case 'add_category': {
        const name = str(a.name, 50); if (!name) break;
        x = { type: t, name, kind: a.kind === 'income' ? 'income' : 'expense', monthly_budget: posNum(a.monthly_budget), keywords: (Array.isArray(a.keywords) ? a.keywords : []).map(k => str(k, 40).toLowerCase()).filter(Boolean).slice(0, 30) }; break;
      }
      case 'rename_category': if (str(a.name) && str(a.new_name)) x = { type: t, name: str(a.name, 50), new_name: str(a.new_name, 50) }; break;
      case 'delete_category': if (str(a.name)) x = { type: t, name: str(a.name, 50) }; break;
      case 'set_budget': { const amt = num(a.amount); if (str(a.category) && Number.isFinite(amt) && amt >= 0) x = { type: t, category: str(a.category, 50), amount: round2(amt) }; break; }
      case 'add_keyword': if (str(a.category) && str(a.keyword)) x = { type: t, category: str(a.category, 50), keyword: str(a.keyword, 40).toLowerCase() }; break;
      case 'add_card': {
        const name = str(a.name, 60); if (!name) break;
        const last4 = /^\d{4}$/.test(str(a.last4)) ? str(a.last4) : null;
        x = { type: t, name, bank: str(a.bank, 60), last4, credit_limit: posNum(a.credit_limit), statement_day: intIn(a.statement_day, 1, 31), due_day: intIn(a.due_day, 1, 31) }; break;
      }
      case 'card_payment': { const amount = posNum(a.amount); if (amount) x = { type: t, card: str(a.card, 60), amount, date: dateOr(a.date, todayISO) }; break; }
      case 'set_salary': { const amount = posNum(a.amount); if (amount) x = { type: t, amount, salary_day: intIn(a.salary_day, 1, 31) }; break; }
      case 'add_goal': {
        const title = str(a.title, 150); if (!title) break;
        const goal_type = ['money','count','milestone','habit'].includes(a.goal_type) ? a.goal_type : 'count';
        const period = a.period === 'monthly' ? 'monthly' : 'yearly';
        x = { type: t, title, goal_type, period, target: posNum(a.target), unit: str(a.unit, 30), money_source: a.money_source === 'manual' ? 'manual' : 'savings', reward: str(a.reward, 150),
          year: intIn(a.year, 2000, 2100) || today.getFullYear(), month: period === 'monthly' ? (intIn(a.month, 1, 12) || today.getMonth() + 1) : null,
          milestones: (Array.isArray(a.milestones) ? a.milestones : []).map(m => str(m, 150)).filter(Boolean).slice(0, 30), linked_task: str(a.linked_task, 150), parent_goal: str(a.parent_goal, 150) };
        if (goal_type !== 'milestone' && !x.target) { errors.push(`Goal “${title}” needs a target number.`); x = null; }
        break;
      }
      case 'log_goal': { const amount = num(a.amount); if (str(a.goal) && Number.isFinite(amount) && amount !== 0 && Math.abs(amount) < 1e9) x = { type: t, goal: str(a.goal, 150), amount: round2(amount), date: dateOr(a.date, todayISO), note: str(a.note, 200) }; break; }
      case 'add_milestone': case 'complete_milestone': if (str(a.goal) && str(a.milestone)) x = { type: t, goal: str(a.goal, 150), milestone: str(a.milestone, 150) }; break;
      case 'add_task': if (str(a.title)) x = { type: t, title: str(a.title, 150), frequency: ['daily','monthly','once'].includes(a.frequency) ? a.frequency : 'once', due_date: isISODate(a.due_date) ? a.due_date : null }; break;
      case 'complete_task': if (str(a.task)) x = { type: t, task: str(a.task, 150), date: dateOr(a.date, todayISO) }; break;
      case 'delete_task': if (str(a.task)) x = { type: t, task: str(a.task, 150) }; break;
      case 'query': {
        const metrics = ['expense','income','net','savings_rate','credit_card','top_categories','summary'];
        x = { type: t, metric: metrics.includes(a.metric) ? a.metric : 'expense', category: str(a.category, 50), payment_method: str(a.payment_method) ? normPayment(a.payment_method) : '', card: str(a.card, 60),
          year: intIn(a.year, 2000, 2100) || today.getFullYear(), month: intIn(a.month, 1, 12), compare_year: intIn(a.compare_year, 2000, 2100), compare_month: intIn(a.compare_month, 1, 12) };
        if (a.month === null || a.month === undefined || a.month === '') x.month = null;
        break;
      }
    }
    if (x) actions.push(x); else if (!errors.length) errors.push(`Couldn't understand one “${t}” instruction.`);
  }
  return { actions, errors };
}

export function describeAction(a, ctx) {
  const cats = ctx.categories || [];
  switch (a.type) {
    case 'add_transaction': {
      const c = findByName(cats.filter(x => x.kind === a.txn_type), a.category) || guessCategory(a.description, cats, a.txn_type) || fallbackCategory(cats, a.txn_type);
      return `${a.txn_type === 'income' ? 'Add income' : 'Add expense'} ${inr(a.amount)} · ${a.description} · ${c ? c.name : 'Other'} · ${a.payment_method}${a.card ? ' (' + a.card + ')' : ''} · ${prettyDate(a.date)}`;
    }
    case 'edit_transaction': case 'delete_transaction': {
      const t = findTransaction(ctx.transactions, a.match, cats);
      const what = t ? `“${t.description}” ${inr(t.amount)} on ${prettyDate(t.txn_date)}` : 'a matching transaction (none found yet)';
      if (a.type === 'delete_transaction') return `Delete ${what}`;
      const ch = a.changes; const parts = [];
      if (ch.amount) parts.push(`amount → ${inr(ch.amount)}`); if (ch.category) parts.push(`category → ${ch.category}`); if (ch.description) parts.push(`description → ${ch.description}`);
      if (ch.payment_method) parts.push(`payment → ${ch.payment_method}`); if (ch.card) parts.push(`card → ${ch.card}`); if (ch.date) parts.push(`date → ${prettyDate(ch.date)}`); if (ch.txn_type) parts.push(`type → ${ch.txn_type}`);
      return `Update ${what}: ${parts.join(', ')}`;
    }
    case 'add_category': return `Create ${a.kind} category “${a.name}”${a.monthly_budget ? ` with monthly budget ${inr(a.monthly_budget)}` : ''}${a.keywords.length ? ` (keywords: ${a.keywords.join(', ')})` : ''}`;
    case 'rename_category': return `Rename category “${a.name}” → “${a.new_name}”`;
    case 'delete_category': return `Delete category “${a.name}” (its transactions become Uncategorised)`;
    case 'set_budget': return `Set monthly budget for “${a.category}” to ${inr(a.amount)}`;
    case 'add_keyword': return `Always classify “${a.keyword}” as “${a.category}”`;
    case 'add_card': return `Add credit card “${a.name}”${a.credit_limit ? ` · limit ${inr(a.credit_limit)}` : ''}${a.statement_day ? ` · statement day ${a.statement_day}` : ''}${a.due_day ? ` · due day ${a.due_day}` : ''}`;
    case 'card_payment': return `Record card bill payment ${inr(a.amount)}${a.card ? ` for ${a.card}` : ''} on ${prettyDate(a.date)}`;
    case 'set_salary': return `Set monthly salary to ${inr(a.amount)}${a.salary_day ? ` (credited on day ${a.salary_day})` : ''}`;
    case 'add_goal': return `Create ${a.period} ${GOAL_TYPES[a.goal_type].toLowerCase()} goal “${a.title}”${a.target ? ` · target ${a.goal_type === 'money' ? inr(a.target) : a.target + (a.unit ? ' ' + a.unit : '')}` : ''}${a.milestones.length ? ` · ${a.milestones.length} milestones` : ''}${a.reward ? ` · reward: ${a.reward}` : ''}`;
    case 'log_goal': return `Log ${a.amount > 0 ? '+' : ''}${a.amount} on goal “${a.goal}”`;
    case 'add_milestone': return `Add milestone “${a.milestone}” to “${a.goal}”`;
    case 'complete_milestone': return `Mark milestone “${a.milestone}” done in “${a.goal}”`;
    case 'add_task': return `Add ${a.frequency === 'once' ? 'to-do' : a.frequency + ' task'} “${a.title}”${a.due_date ? ` due ${prettyDate(a.due_date)}` : ''}`;
    case 'complete_task': return `Mark “${a.task}” done`;
    case 'delete_task': return `Delete task “${a.task}”`;
    default: return a.type;
  }
}

// ---------- offline rule-based parser (fallback when Gemini is unavailable) ----------
const MON_RE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const monIdx = s => ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(String(s).slice(0, 3).toLowerCase());
export function extractDate(text, today) {
  let m; const t = String(text);
  const done = (d, re) => ({ date: toISO(d), rest: t.replace(re, ' ').replace(/\s+/g, ' ').trim(), found: true });
  if ((m = /\bday before yesterday\b/i.exec(t))) return done(addDays(today, -2), m[0]);
  if ((m = /\byesterday\b/i.exec(t))) return done(addDays(today, -1), m[0]);
  if ((m = /\b(?:on\s+)?(\d{4})-(\d{2})-(\d{2})\b/.exec(t)) && fromISO(`${m[1]}-${m[2]}-${m[3]}`)) return done(fromISO(`${m[1]}-${m[2]}-${m[3]}`), m[0]);
  if ((m = /\b(?:on\s+)?(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})\b/.exec(t))) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; const iso = `${y}-${pad2(m[2])}-${pad2(m[1])}`;
    if (fromISO(iso)) return done(fromISO(iso), m[0]);
  }
  const mk = (dd, mi, yy) => { let y = yy ? +yy : today.getFullYear(); let d = new Date(y, mi, +dd); if (!yy && d > today) d = new Date(y - 1, mi, +dd); return d.getDate() === +dd ? d : null; };
  if ((m = new RegExp(`\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MON_RE}\\b(?:,?\\s+(\\d{4}))?`, 'i').exec(t))) { const d = mk(m[1], monIdx(m[2]), m[3]); if (d) return done(d, m[0]); }
  if ((m = new RegExp(`\\b(?:on\\s+)?${MON_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?`, 'i').exec(t))) { const d = mk(m[2], monIdx(m[1]), m[3]); if (d) return done(d, m[0]); }
  if ((m = /\btoday\b/i.exec(t))) return done(today, m[0]);
  return { date: toISO(today), rest: t.trim(), found: false };
}
export function parseAmount(text) {
  const re = /(?:₹|\brs\.?|\binr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|l|lakhs?|lacs?|cr|crores?)?\b/i;
  const m = re.exec(String(text)); if (!m) return null;
  let v = parseFloat(m[1].replace(/,/g, '')); if (!Number.isFinite(v)) return null;
  const u = (m[2] || '').toLowerCase();
  if (u === 'k') v *= 1e3; else if (u.startsWith('l')) v *= 1e5; else if (u.startsWith('cr')) v *= 1e7;
  return { value: round2(v), match: m[0] };
}
function extractPeriod(low, today) {
  let m; const y = today.getFullYear(), mo = today.getMonth() + 1;
  if (/\blast month\b|\bprevious month\b/.test(low)) { const d = new Date(y, mo - 2, 1); return { year: d.getFullYear(), month: d.getMonth() + 1 }; }
  if (/\blast year\b/.test(low)) return { year: y - 1, month: null };
  if (/\bthis year\b|\bso far\b|\bytd\b|\bannual\b|\byearly\b/.test(low)) return { year: y, month: null };
  if ((m = new RegExp(`\\b${MON_RE}\\b(?:\\s+(\\d{4}))?`, 'i').exec(low))) {
    const mi = monIdx(m[1]) + 1; let yy = m[2] ? +m[2] : y; if (!m[2] && mi > mo) yy = y - 1; return { year: yy, month: mi };
  }
  return { year: y, month: mo };
}
function mentionedItem(low, list, key = 'name') {
  const t = ' ' + norm(low) + ' '; let best = null, len = 0;
  for (const x of list || []) { const n = norm(x[key]); if (n && t.includes(' ' + n + ' ') && n.length > len) { best = x; len = n.length; } }
  if (best) return best;
  for (const x of list || []) { const first = norm(x[key]).split(' ')[0]; if (first && first.length > 2 && t.includes(' ' + first + ' ')) return x; }
  return null;
}
const HELP = 'I can log expenses ("spent 350 on Swiggy with HDFC credit card"), income ("salary 85000"), categories ("add category Pets"), budgets ("set budget for Food & dining to 8000"), goals ("add yearly goal save 300000 reward trip"), progress ("add 10000 to Emergency fund"), tasks ("add daily task read 10 pages", "done read 10 pages"), and answer questions ("how much did I spend on food last month?").';

export function parseMessage(text, ctx) {
  const today = ctx.today; const raw = String(text || '').trim();
  const out = (reply, actions = []) => ({ reply, actions });
  if (!raw) return out(HELP);
  const low = raw.toLowerCase(); let m;

  // questions
  if (/^(how much|how many|what('s| is| are| did| was)?|show|total|summary|summari[sz]e|overview|compare|balance|where did|top )/i.test(raw) || /\?\s*$/.test(raw)) {
    const p = extractPeriod(low, today);
    let metric = 'expense';
    if (/summary|overview|summari[sz]e/.test(low)) metric = 'summary';
    else if (/\btop\b|most|biggest|where did/.test(low)) metric = 'top_categories';
    else if (/credit card/.test(low)) metric = 'credit_card';
    else if (/sav|balance|left|net\b/.test(low)) metric = 'net';
    else if (/earn|income|salary|receiv/.test(low)) metric = 'income';
    const cat = mentionedItem(low, ctx.categories) || guessCategory(low, ctx.categories);
    const q = { type: 'query', metric, year: p.year, month: p.month, category: metric === 'expense' || metric === 'credit_card' ? (cat ? cat.name : '') : '' };
    if ((m = new RegExp(`compare\\s+${MON_RE}\\s+(?:and|vs\\.?|with|to)\\s+${MON_RE}`, 'i').exec(low))) {
      const a = extractPeriod(m[1], today), b = extractPeriod(m[2], today);
      Object.assign(q, { year: a.year, month: a.month, compare_year: b.year, compare_month: b.month, metric: metric === 'summary' ? 'expense' : metric });
    }
    return out("Here's what I found:", [q]);
  }
  const { date, rest } = extractDate(raw, today);

  if ((m = /^(?:please\s+)?(?:add|create|make|new)\s+(?:a\s+|an\s+)?(?:new\s+)?(income\s+|expense\s+)?category\s*(?:called|named|:)?\s*(.+?)(?:\s+with\s+(?:a\s+)?(?:monthly\s+)?budget\s+(?:of\s+)?(.+))?$/i.exec(rest)))
    return out('Sure — confirm the new category below.', [{ type: 'add_category', name: m[2].replace(/^["“']|["”']$/g, ''), kind: /income/i.test(m[1] || '') ? 'income' : 'expense', monthly_budget: m[3] ? parseAmount(m[3])?.value : null, keywords: [] }]);
  if ((m = /^rename\s+(?:the\s+)?(?:category\s+)?(.+?)\s+(?:category\s+)?(?:to|as)\s+(.+)$/i.exec(rest))) return out('Confirm the rename below.', [{ type: 'rename_category', name: m[1], new_name: m[2] }]);
  if ((m = /^(?:delete|remove)\s+(?:the\s+)?category\s+(.+)$/i.exec(rest))) return out('Please confirm.', [{ type: 'delete_category', name: m[1] }]);
  if ((m = /^(?:set\s+)?(?:the\s+)?(?:monthly\s+)?budget\s+(?:for|of|on)\s+(.+?)\s+(?:to|as|=|at|of)\s+(.+)$/i.exec(rest)) || (m = /^(?:set\s+)?(.+?)\s+budget\s+(?:to\s+|as\s+|=\s*|at\s+|of\s+)?(.+)$/i.exec(rest))) {
    const a = parseAmount(m[2]); if (a) return out('Confirm the budget below.', [{ type: 'set_budget', category: m[1], amount: a.value }]);
  }
  if ((m = /^(?:always\s+)?(?:put|map|classify|categori[sz]e|treat)\s+(.+?)\s+(?:under|in|into|as)\s+(.+?)(?:\s+category)?$/i.exec(rest))) return out('Got it — I\'ll remember that.', [{ type: 'add_keyword', keyword: m[1].replace(/^["“']|["”']$/g, ''), category: m[2] }]);

  if ((m = /^(?:add|new|create)\s+(?:a\s+|my\s+)?(?:credit\s+)?card\s+(.+)$/i.exec(rest))) {
    const s = m[1]; const name = s.split(/\s+(?:with|limit|statement|due|ending)\b/i)[0].trim();
    const lim = /limit\s*(?:of\s*)?([\d.,]+\s*(?:k|l|lakhs?|lacs?)?)/i.exec(s), st = /statement\s*(?:day|date)?\s*(?:on\s*)?(\d{1,2})/i.exec(s), du = /due\s*(?:day|date)?\s*(?:on\s*)?(\d{1,2})/i.exec(s), l4 = /ending\s*(?:in\s*)?(\d{4})/i.exec(s);
    return out('Confirm the card details below.', [{ type: 'add_card', name, credit_limit: lim ? parseAmount(lim[1])?.value : null, statement_day: st ? +st[1] : null, due_day: du ? +du[1] : null, last4: l4 ? l4[1] : null }]);
  }
  if (/\b(card bill|card payment|paid (?:my |the )?(?:credit )?card|credit card bill|pay(?:ment)? (?:of|for) (?:my |the )?(?:credit )?card)\b/i.test(rest)) {
    const a = parseAmount(rest); const card = mentionedItem(rest, ctx.cards);
    if (a) return out('Confirm the card payment below.', [{ type: 'card_payment', amount: a.value, card: card ? card.name : '', date }]);
  }
  if (/\b(set|update|change)\s+(?:my\s+)?(?:monthly\s+)?salary\b|\bmy (?:monthly )?salary is\b/i.test(rest)) {
    const a = parseAmount(rest); const d = /\bon\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\b/i.exec(rest);
    if (a) return out('Confirm your monthly salary below.', [{ type: 'set_salary', amount: a.value, salary_day: d ? +d[1] : null }]);
  }

  // goals
  if ((m = /^(?:add|create|set|new)\s+(?:a\s+|an\s+)?(yearly|monthly|annual)?\s*goal\b\s*(?:to\s+|:|-)?\s*(.+)$/i.exec(rest))) {
    let body = m[2]; let reward = '';
    const rw = /\s*(?:,|with)?\s*reward\s*(?::|is|=|-)?\s*(.+)$/i.exec(body); if (rw) { reward = rw[1].trim(); body = body.slice(0, rw.index).trim(); }
    const amt = parseAmount(body); const bl = body.toLowerCase();
    const goal_type = /\b(save|saving|savings|fund|invest|corpus|repay|debt)\b|₹|\brs\b/.test(bl) ? 'money' : /\b(daily|every day|streak|habit)\b/.test(bl) ? 'habit' : amt ? 'count' : 'milestone';
    const period = /month/i.test(m[1] || '') ? 'monthly' : 'yearly';
    const unitM = amt && goal_type === 'count' ? new RegExp(amt.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+([a-z]+)', 'i').exec(body) : null;
    const target = amt ? amt.value : goal_type === 'habit' ? (period === 'monthly' ? daysInMonth(today.getFullYear(), today.getMonth()) : 365) : null;
    return out('Here is your new goal — confirm to save it.', [{ type: 'add_goal', title: body.charAt(0).toUpperCase() + body.slice(1), goal_type, period, target, unit: unitM ? unitM[1] : (goal_type === 'habit' ? 'days' : ''), money_source: 'savings', reward, milestones: [] }]);
  }
  if ((m = /^(?:add|log|put|saved?|deposit(?:ed)?|transfer(?:red)?)\s+(.+?)\s+(?:to|towards?|into|for|in)\s+(?:my\s+|the\s+)?(.+?)(?:\s+goal)?$/i.exec(rest))) {
    const g = findByName(ctx.goals, m[2], 'title'); const a = parseAmount(m[1]);
    if (g && a) return out(`Nice progress on “${g.title}”!`, [{ type: 'log_goal', goal: g.title, amount: a.value, date }]);
  }
  if ((m = /^(?:did|done|completed|finished|read|ran|walked|logged?)\s+(\d+(?:\.\d+)?)\s+(.+)$/i.exec(rest))) {
    const g = findByName(ctx.goals, m[2], 'title') || mentionedItem(m[2], ctx.goals, 'title');
    if (g) return out(`Logging that on “${g.title}”.`, [{ type: 'log_goal', goal: g.title, amount: +m[1], date }]);
  }
  if ((m = /^(?:add|create|new)\s+(?:a\s+)?(daily|monthly|one[- ]?time)?\s*(?:task|todo|to-do|to do|habit)\s*:?\s*(.+)$/i.exec(rest)) || (m = /^(?:remind me to)\s+()(.+)$/i.exec(rest))) {
    const f = (m[1] || '').toLowerCase(); const frequency = f === 'daily' ? 'daily' : f === 'monthly' ? 'monthly' : 'once';
    return out('Confirm the task below.', [{ type: 'add_task', title: m[2], frequency, due_date: frequency === 'once' && /\b(today|tomorrow)\b|\d/.test(raw) && date !== toISO(today) ? date : null }]);
  }
  if ((m = /^(?:completed?|finished|done(?:\s+with)?|mark(?:ed)?|tick(?:ed)?)\s+(?:the\s+)?(.+?)(?:\s+as\s+(?:done|complete[d]?))?(?:\s+milestone)?$/i.exec(rest))) {
    const name = m[1];
    for (const g of ctx.goals || []) { const ms = findByName((ctx.milestones || []).filter(x => x.goal_id === g.id && !x.done), name, 'title'); if (ms) return out('Milestone reached! 🎉', [{ type: 'complete_milestone', goal: g.title, milestone: ms.title }]); }
    const task = findByName(ctx.tasks, name, 'title'); if (task) return out('Well done! ✅', [{ type: 'complete_task', task: task.title, date }]);
  }
  if ((m = /^(?:delete|remove)\s+(?:the\s+)?task\s+(.+)$/i.exec(rest))) return out('Please confirm.', [{ type: 'delete_task', task: m[1] }]);
  if (/^(?:undo|delete|remove)\b(?:\s+(?:the\s+)?(?:last|latest|previous)\s*(?:expense|transaction|entry|income)?)?$/i.test(rest)) return out('Confirm the deletion below.', [{ type: 'delete_transaction', match: { last: true } }]);
  if ((m = /^(?:change|update|edit|move|correct)\s+(?:the\s+)?(.*?)\s*(?:expense|transaction|entry|payment)?\s+to\s+(.+)$/i.exec(rest))) {
    const target = m[2].trim(); const a = parseAmount(target);
    const what = m[1].replace(/['’]s\b/gi, ' ').replace(/^(?:last|latest|previous)$/i, '').replace(/\s+/g, ' ').trim();
    const match = what && !/^(last|latest|previous)\b/i.test(what) ? { description: what.replace(/\b(my|the|last|latest)\b/gi, '').trim() } : { last: true };
    if (extractDate(raw, today).found) match.date = date;
    const changes = a && /^[₹\d]|^rs/i.test(target) ? { amount: a.value } : { category: target.replace(/\s+category$/i, '') };
    return out('Confirm the change below.', [{ type: 'edit_transaction', match, changes }]);
  }

  // money in / out
  const amt = parseAmount(rest);
  if (amt) {
    const isIncome = /\b(salary|payroll|received|got paid|earned|income|bonus|refund|cashback|credited|interest)\b/i.test(rest) && !/\b(spent|paid|bought|purchase)\b/i.test(rest);
    const card = mentionedItem(rest, ctx.cards);
    let payment = /credit ?card|\bcc\b/i.test(rest) ? 'Credit card' : /debit ?card/i.test(rest) ? 'Debit card' : /\bcash\b/i.test(rest) ? 'Cash' : /\b(neft|imps|bank transfer|net ?banking)\b/i.test(rest) ? 'Bank transfer' : /\b(upi|gpay|google pay|phonepe|paytm)\b/i.test(rest) ? 'UPI' : card ? 'Credit card' : /\bcard\b/i.test(rest) ? 'Credit card' : isIncome ? 'Bank transfer' : 'UPI';
    let desc = rest.replace(amt.match, ' ')
      .replace(/\b(i|have|has|had|just|spent|spend|paid|pay|bought|buy|purchased?|expense|received|got|earned|credited|using|used|via|through|by|with|on|for|at|from|to|my|the|a|an|of|rs|inr|rupees?|today|credit ?card|debit ?card|card|cash|upi|gpay|google pay|phonepe|paytm|neft|imps|bank transfer|net ?banking)\b/gi, ' ')
      .replace(/[₹.,!]/g, ' ');
    if (card) desc = desc.replace(new RegExp('\\b' + norm(card.name).split(' ').map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + '\\b', 'gi'), ' ');
    desc = desc.replace(/\b(hdfc|icici|sbi|axis|kotak|amex|yes bank|idfc|rbl|au)\b/gi, ' ').replace(/\s+/g, ' ').trim();
    if (!desc) desc = isIncome ? 'Income' : 'Expense';
    desc = desc.charAt(0).toUpperCase() + desc.slice(1);
    const kind = isIncome ? 'income' : 'expense';
    const cat = /\bsalary|payroll\b/i.test(rest) && isIncome ? findByName(ctx.categories, 'Salary') : guessCategory(rest, ctx.categories, kind);
    return out(isIncome ? 'Nice! Confirm the income below.' : 'Got it — confirm and I\'ll save it.', [{ type: 'add_transaction', txn_type: kind, amount: amt.value, description: /\bsalary\b/i.test(rest) && isIncome ? 'Salary' : desc, category: cat ? cat.name : '', payment_method: payment, card: card ? card.name : '', date }]);
  }
  return out("I didn't quite catch that. " + HELP);
}
