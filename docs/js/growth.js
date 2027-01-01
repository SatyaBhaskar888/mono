// MONO — Growth tab: 12-week AI Engineer study plan, fitness (gym / home / calisthenics), daily habits.
// Data lives in Supabase tables growth_settings (one row per user) and growth_days (one row per user per day).
import * as L from './logic.js?v=2';
import { SRC, WEEKS, EXTRAS, FIT, WEEKPLAN, FIT_DAILY, WL, WL_WEEK, HABITS } from './growth-data.js?v=2';

export const PLAN_START = '2027-01-01';
export const FIT_END = '2027-03-18';
export const PLAN_DAYS = 84;
export const MODES = { gym: 'Gym', home: 'Home (no gym)', cali: 'Calisthenics plan' };
const AREAS = { study: 'Study', fitness: 'Fitness', habits: 'Habits' };

export const G = { ready: false, missing: false, error: '', settings: null, days: {}, sub: 'today', cur: { study: null, fitness: null, habits: null } };
let api = null;

// ---------- date helpers ----------
const todayISO = () => L.toISO(new Date());
const addD = (iso, n) => L.toISO(L.addDays(L.fromISO(iso), n));
const diff = (a, b) => L.dayDiff(L.fromISO(b), L.fromISO(a)); // a − b in days
const fmt = iso => { const d = L.fromISO(iso); return d ? d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : String(iso || ''); };
const esc = s => L.escapeHtml(s);
const st = () => G.settings || { study_start: PLAN_START, fit_end: FIT_END, fit_mode: 'gym', custom_habits: [] };
const weekday0 = iso => (L.fromISO(iso).getDay() + 6) % 7; // Monday = 0

// ---------- plan logic (pure, ported from the tracker) ----------
const dayData = iso => G.days[iso] || {};
export const modeFor = iso => dayData(iso).mode || st().fit_mode || 'gym';
const ckey = (kind, iso) => (kind === 'fitness' && modeFor(iso) !== 'cali' ? 'fitness-' + modeFor(iso) : kind);
const checksOf = (kind, iso) => ((dayData(iso).c || {})[ckey(kind, iso)]) || {};

export function studyFor(iso) {
  const i = diff(iso, st().study_start); if (i < 0 || i >= PLAN_DAYS) return null;
  const w = Math.floor(i / 7), d = i % 7; const W = WEEKS[w];
  return { i, w, d, W, day: W.days[d] };
}
const studyTasks = iso => { const s = studyFor(iso); return s ? s.day[1] : []; };
function phaseOf(iso) { const i = diff(iso, st().study_start); return i < 21 ? 'A' : i < 49 ? 'B' : 'C'; }
export function fitFor(iso) {
  const i = diff(iso, st().study_start); if (i < 0 || iso > st().fit_end) return null;
  const wd = weekday0(iso); const mode = modeFor(iso);
  if (mode !== 'cali') {
    const type = WL_WEEK[wd]; const home = mode === 'home';
    if (!type) return { mode, type: null, plan: { n: 'Rest' }, tasks: WEEKPLAN[6].rec.concat(FIT_DAILY.slice(1)), i, ex: 0 };
    const D = WL[type]; const ex = D.ex.map(e => (home ? e[3] : e[0]) + ' (' + e[1] + ' × ' + e[2] + ')');
    return { mode, type, plan: { n: D.n }, warm: D.warm[home ? 1 : 0], tasks: [D.warm[home ? 1 : 0]].concat(ex, FIT_DAILY.slice(1)), i, ex: D.ex.length };
  }
  const plan = WEEKPLAN[wd]; const ph = phaseOf(iso); let tasks = [];
  if (plan.rec) tasks = plan.rec.slice(); else { tasks.push(FIT_DAILY[0]); plan.parts.forEach(p => FIT[p][ph].forEach(x => tasks.push(p + ': ' + x))); }
  return { mode, plan, ph, tasks: tasks.concat(FIT_DAILY.slice(1)), i };
}
export const habitTasks = () => HABITS.concat(st().custom_habits || []);
export function tasksFor(kind, iso) { if (kind === 'study') return studyTasks(iso); if (kind === 'fitness') { const f = fitFor(iso); return f ? f.tasks : []; } return habitTasks(); }
export function pct(kind, iso) { const t = tasksFor(kind, iso); if (!t.length) return null; const c = checksOf(kind, iso); let n = 0; t.forEach((_, i) => { if (c[i]) n++; }); return n / t.length; }
function doneCount(kind, iso) { const t = tasksFor(kind, iso); const c = checksOf(kind, iso); return { done: t.filter((_, i) => c[i]).length, total: t.length }; }
export function streak(kind) { let d = todayISO(), n = 0; if ((pct(kind, d) || 0) < 1) d = addD(d, -1); while (n < 400) { const p = pct(kind, d); if (p === null || p < 1) break; n++; d = addD(d, -1); } return n; }
function overallStudy() { let tot = 0, dn = 0; for (let i = 0; i < PLAN_DAYS; i++) { const d = addD(st().study_start, i); const tk = studyTasks(d); tot += tk.length; const c = checksOf('study', d); tk.forEach((_, j) => { if (c[j]) dn++; }); } return tot ? dn / tot : 0; }
const lkey = iso => modeFor(iso);
function lastLog(mode, iso, type, idx) {
  for (let k = 1; k <= 21; k++) { const d = addD(iso, -k); if (WL_WEEK[weekday0(d)] !== type) continue; const L2 = ((dayData(d).logs || {})[mode] || {})[idx]; if (L2 && ((L2.r || []).some(x => x !== '' && x != null) || L2.w)) return { d, L: L2 }; }
  return null;
}

// ---------- persistence ----------
const timers = {};
function touch(iso) { const d = G.days[iso] = G.days[iso] || {}; d.c = d.c || {}; return d; }
function persist(iso) { clearTimeout(timers[iso]); timers[iso] = setTimeout(() => { flush(iso); }, 500); }
async function flush(iso) {
  delete timers[iso];
  try {
    const { error } = await api.sb().from('growth_days').upsert({ user_id: api.userId(), day: iso, data: G.days[iso] || {}, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' });
    if (error) throw error;
  } catch (e) { api.toast('Growth progress not saved: ' + api.friendlyError(e), true); throw e; }
}
async function saveNow(iso) { clearTimeout(timers[iso]); await flush(iso); }
async function saveSettings(patch) {
  const row = { ...st(), ...patch, user_id: api.userId(), updated_at: new Date().toISOString() };
  const { data, error } = await api.sb().from('growth_settings').upsert(row).select().single();
  if (error) throw error; G.settings = normSettings(data); return G.settings;
}
function normSettings(r) { return { ...r, custom_habits: Array.isArray(r.custom_habits) ? r.custom_habits : [] }; }
const isMissing = e => /relation .* does not exist|schema cache|growth_(settings|days)/i.test((e && (e.message || e.details || e.hint)) || '') || (e && (e.code === '42P01' || e.code === 'PGRST205'));

export async function loadGrowth() {
  G.ready = false; G.missing = false; G.error = ''; G.days = {};
  const sb = api.sb();
  const { data: s, error: se } = await sb.from('growth_settings').select('*').maybeSingle();
  if (se) { if (isMissing(se)) { G.missing = true; return { firstRun: false }; } throw se; }
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('growth_days').select('day,data').order('day', { ascending: true }).range(from, from + 999);
    if (error) { if (isMissing(error)) { G.missing = true; return { firstRun: false }; } throw error; }
    for (const r of data || []) G.days[r.day] = r.data && typeof r.data === 'object' ? r.data : {};
    if (!data || data.length < 1000) break;
  }
  let firstRun = false;
  if (!s) { await saveSettings({ study_start: PLAN_START, fit_end: FIT_END, fit_mode: 'gym', custom_habits: [] }); firstRun = true; }
  else G.settings = normSettings(s);
  G.ready = true; return { firstRun };
}

// ---------- UI pieces ----------
const I = n => api.icon(n);
function daynav(kind) {
  return `<div class="g-daynav"><button type="button" class="btn sm" data-gact="nav" data-k="${kind}" data-step="-1" aria-label="Previous day">${I('left')}</button>
    <input class="input" type="date" data-gact="pick" data-k="${kind}" value="${G.cur[kind]}" aria-label="Pick a date">
    <button type="button" class="btn sm" data-gact="nav" data-k="${kind}" data-step="1" aria-label="Next day">${I('right')}</button>
    <button type="button" class="btn sm soft" data-gact="nav" data-k="${kind}" data-step="0">Today</button><span class="g-muted">${esc(fmt(G.cur[kind]))}</span></div>`;
}
function progress(kind, iso) {
  const p = pct(kind, iso); if (p === null) return ''; const { done, total } = doneCount(kind, iso);
  return `<div class="track" role="progressbar" aria-valuenow="${Math.round(p * 100)}" aria-valuemin="0" aria-valuemax="100" style="margin:10px 0 6px"><span style="width:${(p * 100).toFixed(1)}%"></span></div><div class="g-muted">${Math.round(p * 100)}% complete · ${done} of ${total}</div>`;
}
function row(kind, iso, i, label, checked, inner = '') {
  return `<div class="task ${checked ? 'done' : ''}"><input type="checkbox" class="check" data-gact="check" data-k="${kind}" data-d="${iso}" data-i="${i}" ${checked ? 'checked' : ''} aria-label="Mark done: ${esc(String(label).replace(/<[^>]+>/g, ''))}"><div class="t">${inner ? `<div>${label}</div>${inner}` : `<b>${label}</b>`}</div></div>`;
}
function checklist(kind, iso) { const c = checksOf(kind, iso); return `<div class="list">${tasksFor(kind, iso).map((x, i) => row(kind, iso, i, esc(x), !!c[i])).join('')}</div>`; }
function heat(kind, from, days) {
  const t = todayISO(); let h = '';
  for (let k = 0; k < days; k++) {
    const d = addD(from, k); const p = d > t ? null : pct(kind, d);
    const cls = p === null ? '' : p >= 1 ? 'p3' : p >= 0.5 ? 'p2' : p > 0 ? 'p1' : '';
    h += `<button type="button" class="g-cell ${cls} ${d === t ? 'today' : ''}" title="${esc(fmt(d))}${p !== null ? ' · ' + Math.round(p * 100) + '%' : ''}" data-gact="jump" data-k="${kind}" data-d="${d}">${L.fromISO(d).getDate()}</button>`;
  }
  return `<div class="g-heat">${h}</div><div class="g-legend"><span><i class="g-cell p1"></i>Started</span><span><i class="g-cell p2"></i>Half done</span><span><i class="g-cell p3"></i>All done</span></div>`;
}
const pctLabel = p => (p === null ? '—' : Math.round(p * 100) + '%');

// ---------- sub-pages ----------
function subToday() {
  const t = todayISO(); const s = studyFor(t); const f = fitFor(t); const daysLeft = diff(st().fit_end, t);
  const sp = pct('study', t), fp = pct('fitness', t), hp = pct('habits', t);
  return `<div class="grid metrics">
      ${api.metric('teal', 'growth', 'Study today', pctLabel(sp), s ? `Week ${s.w + 1} · Day ${s.i + 1} of ${PLAN_DAYS}` : diff(t, st().study_start) < 0 ? `Starts ${esc(L.prettyDate(st().study_start))}` : 'Plan finished')}
      ${api.metric('coral', 'tasks', 'Fitness today', pctLabel(fp), f ? esc(f.plan.n) : 'No workout scheduled')}
      ${api.metric('blue', 'goals', 'Habits today', pctLabel(hp), `${doneCount('habits', t).done} of ${habitTasks().length} habits`)}
      ${api.metric('gold', 'percent', 'Study plan overall', Math.round(overallStudy() * 100) + '%', `Streaks ${streak('study')} / ${streak('fitness')} / ${streak('habits')} days`)}
    </div>
    <div class="grid cols-main">
      <div class="grid" style="gap:16px">
        <div class="card"><div class="card-head"><div><h2>Today's study</h2><p>${s ? `${esc(s.W.t)}` : 'About 2 hours a day'}</p></div><button class="btn sm" data-gact="sub" data-s="study">Full plan ${I('right')}</button></div>
          <div class="card-body">${s ? `<div class="g-chips"><span class="pill teal">Week ${s.w + 1}</span><span class="pill blue">Day ${s.i + 1} of ${PLAN_DAYS}</span><span class="pill muted">About 2 hours</span></div><h3 class="g-h3">${esc(s.day[0])}</h3>${progress('study', t)}${checklist('study', t)}`
            : `<div class="empty">${diff(t, st().study_start) < 0 ? `The study plan starts on <b>${esc(fmt(st().study_start))}</b>.` : 'The 12-week plan is complete. 🎉'}</div>`}</div></div>
        <div class="card"><div class="card-head"><div><h2>Today's habits</h2><p>Tick them as you go</p></div><button class="btn sm" data-gact="sub" data-s="habits">Habits ${I('right')}</button></div><div class="card-body">${progress('habits', t)}${checklist('habits', t)}</div></div>
      </div>
      <div class="grid" style="gap:16px">
        <div class="card"><div class="card-head"><div><h2>Workout</h2><p>${f ? `${esc(MODES[f.mode])} · ${esc(f.plan.n)}` : 'Nothing scheduled today'}</p></div></div>
          <div class="card-body">${f ? `${progress('fitness', t)}<p class="g-muted" style="margin:10px 0">${f.type ? 'Log your reps for each set on the Fitness tab.' : 'Recovery day — keep moving gently.'}</p><button class="btn primary block" data-gact="sub" data-s="fitness">Open today's workout</button>` : `<div class="empty">The fitness plan runs ${esc(L.prettyDate(st().study_start))} to ${esc(L.prettyDate(st().fit_end))}.</div>`}
          <div class="kv" style="margin-top:10px"><span>Days to fitness goal</span><b>${daysLeft >= 0 ? daysLeft : 'Done'}</b></div></div></div>
        <div class="card"><div class="card-head"><div><h2>Study · all ${PLAN_DAYS} days</h2><p>Tap a day to open it</p></div></div><div class="card-body">${heat('study', st().study_start, PLAN_DAYS)}</div></div>
        <div class="card"><div class="card-head"><div><h2>Habits · last 28 days</h2></div></div><div class="card-body">${heat('habits', addD(t, -27), 28)}</div></div>
      </div>
    </div>`;
}
function subStudy() {
  const d = G.cur.study; const s = studyFor(d); const start = st().study_start;
  let h = `<div class="card pad" style="margin-bottom:16px">${daynav('study')}</div>`;
  if (!s) h += `<div class="card pad" style="margin-bottom:16px"><div class="empty">No study task on ${esc(fmt(d))}. The plan runs ${esc(fmt(start))} to ${esc(fmt(addD(start, PLAN_DAYS - 1)))}.</div></div>`;
  else h += `<div class="card pad" style="margin-bottom:16px"><div class="g-chips"><span class="pill teal">Week ${s.w + 1}</span><span class="pill blue">Day ${s.i + 1} of ${PLAN_DAYS}</span><span class="pill muted">About 2 hours</span></div>
      <h2 class="g-h2">${esc(s.day[0])}</h2><p class="g-muted">${esc(s.W.t)} · ${esc(fmt(d))}</p>${progress('study', d)}${checklist('study', d)}
      <h3 class="g-h3">Week ${s.w + 1} acceptance criteria</h3><div class="g-accept">${esc(s.W.acc)}</div>
      <h3 class="g-h3">Sources</h3><ul class="g-links">${s.W.src.map(k => `<li><a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ul></div>`;
  h += `<div class="card pad" style="margin-bottom:16px"><h2 class="g-h2">Full 12-week plan</h2><p class="g-muted">Rule: write it yourself first, then ask Copilot to review. Sundays are review and buffer days.</p>
    ${WEEKS.map((W, w) => { let tot = 0, dn = 0; W.days.forEach((dy, k) => { const dd = addD(start, w * 7 + k); tot += dy[1].length; const c = checksOf('study', dd); dy[1].forEach((_, j) => { if (c[j]) dn++; }); });
      return `<details class="g-details"><summary>Week ${w + 1}: ${esc(W.t)} <span class="pill ${dn === tot ? 'ok' : dn ? 'warn' : 'muted'}">${Math.round(dn / tot * 100)}%</span></summary><div class="g-accept" style="margin:8px 0">✅ ${esc(W.acc)}</div>
        <div class="table-wrap"><table class="t g-table"><thead><tr><th>Date</th><th>Topic</th><th>Tasks</th></tr></thead><tbody>${W.days.map((dy, k) => { const dd = addD(start, w * 7 + k); return `<tr><td><button class="g-link" data-gact="jump" data-k="study" data-d="${dd}">${esc(fmt(dd))}</button></td><td>${esc(dy[0])}</td><td>${dy[1].map(esc).join('<br>')}</td></tr>`; }).join('')}</tbody></table></div></details>`; }).join('')}</div>
    <div class="grid cols-even"><div class="card pad"><h2 class="g-h2">Extra topics</h2><p class="g-muted">After or alongside the plan, if time allows.</p><div class="table-wrap"><table class="t g-table"><tbody>${EXTRAS.map(e => `<tr><td><b>${esc(e[0])}</b></td><td>${esc(e[1])}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card pad"><h2 class="g-h2">All sources</h2><ul class="g-links">${Object.values(SRC).map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul></div></div>`;
  return h;
}
function modeBar(iso) {
  const m = modeFor(iso);
  return `<div class="seg" role="group" aria-label="Workout mode">${Object.keys(MODES).map(k => `<button type="button" class="${k === m ? 'active' : ''}" data-gact="mode" data-m="${k}" aria-pressed="${k === m}">${esc(MODES[k])}</button>`).join('')}</div>
    <p class="g-muted" style="margin:8px 0 14px">This choice applies to this day only. Default for new days: <b>${esc(MODES[st().fit_mode || 'gym'])}</b>${m !== (st().fit_mode || 'gym') ? ` <button type="button" class="btn sm ghost" data-gact="defmode" data-m="${m}">Make “${esc(MODES[m])}” the default</button>` : ''}</p>`;
}
function workoutList(iso, f) {
  const c = checksOf('fitness', iso); const D = WL[f.type]; const home = f.mode === 'home'; const log = (dayData(iso).logs || {})[lkey(iso)] || {};
  let h = `<div class="list">` + row('fitness', iso, 0, esc(f.warm), !!c[0]);
  D.ex.forEach((e, x) => {
    const i = x + 1; const Lg = log[x] || { r: [], w: '' }; const prev = lastLog(f.mode, iso, f.type, x); const nm = home ? e[3] : e[0];
    let inp = `<div class="g-sets">`;
    for (let s = 0; s < e[1]; s++) inp += `<input class="input" type="number" min="0" max="999" inputmode="numeric" placeholder="Set ${s + 1}" aria-label="${esc(nm)} set ${s + 1} reps" data-gact="log" data-d="${iso}" data-x="${x}" data-set="${s}" value="${esc((Lg.r || [])[s] ?? '')}">`;
    if (e[4]) inp += `<input class="input g-w" type="number" min="0" step="0.5" inputmode="decimal" placeholder="${home ? 'Backpack kg' : 'Weight kg'}" aria-label="${esc(nm)} weight" data-gact="log" data-d="${iso}" data-x="${x}" data-set="w" value="${esc(Lg.w || '')}">`;
    inp += `</div>`;
    if (prev) inp += `<small class="g-muted">Last time (${esc(L.prettyDate(prev.d))}): ${(prev.L.r || []).map(v => (v === '' || v == null ? '–' : esc(v))).join(' / ')}${prev.L.w ? ' · ' + esc(prev.L.w) + ' kg' : ''}</small>`;
    if (home) inp += `<small class="g-muted" style="display:block">Replaces: ${esc(e[0])}</small>`;
    h += row('fitness', iso, i, `<b>${esc(nm)}</b> <small class="g-muted">${e[1]} sets × ${esc(e[2])} reps</small>`, !!c[i], inp);
  });
  f.tasks.slice(f.ex + 1).forEach((t, k) => { const i = f.ex + 1 + k; h += row('fitness', iso, i, esc(t), !!c[i]); });
  return h + `</div>`;
}
function measures() { return Object.keys(G.days).filter(d => G.days[d].m && (G.days[d].m.w || G.days[d].m.waist)).sort().map(d => ({ d, ...G.days[d].m })); }
function subFitness() {
  const d = G.cur.fitness; const f = fitFor(d); const phaseName = { A: 'Phase A · Foundation (weeks 1-3)', B: 'Phase B · Build (weeks 4-7)', C: 'Phase C · Peak (weeks 8-11)' };
  let h = `<div class="card pad" style="margin-bottom:16px">${daynav('fitness')}</div>`;
  if (!f) h += `<div class="card pad" style="margin-bottom:16px"><div class="empty">No workout on ${esc(fmt(d))}. The plan runs ${esc(fmt(st().study_start))} to ${esc(fmt(st().fit_end))}.</div></div>`;
  else h += `<div class="card pad" style="margin-bottom:16px">${modeBar(d)}<div class="g-chips"><span class="pill teal">${esc(f.mode === 'cali' ? phaseName[f.ph] : MODES[f.mode])}</span><span class="pill blue">Day ${f.i + 1}</span></div>
      <h2 class="g-h2">${esc(f.plan.n)}</h2><p class="g-muted">${esc(fmt(d))}${f.mode !== 'cali' && f.type ? ' · Log the reps for each set, then tick the exercise.' : ''}</p>${progress('fitness', d)}${f.mode !== 'cali' && f.type ? workoutList(d, f) : checklist('fitness', d)}</div>`;
  const ms = measures();
  h += `<div class="grid cols-even"><div class="card pad"><h2 class="g-h2">Weekly check-in (Sunday)</h2><p class="g-muted">Weigh yourself in the morning, measure your waist at the navel, and take a photo in the same light.</p>
      <form data-gform="measure" class="g-measure"><input class="input" type="date" name="day" value="${todayISO()}" aria-label="Date" required><input class="input" type="number" name="w" step="0.1" min="20" max="300" placeholder="Weight kg" aria-label="Weight in kg"><input class="input" type="number" name="waist" step="0.1" min="30" max="250" placeholder="Waist cm" aria-label="Waist in cm"><button class="btn primary">Save</button></form>
      <div class="table-wrap"><table class="t" style="margin-top:10px"><thead><tr><th>Date</th><th class="num">Weight (kg)</th><th class="num">Waist (cm)</th><th></th></tr></thead><tbody>${ms.length ? ms.map(m => `<tr><td>${esc(L.prettyDate(m.d))}</td><td class="num">${esc(m.w || '—')}</td><td class="num">${esc(m.waist || '—')}</td><td><button class="mini" data-gact="mdel" data-d="${m.d}" aria-label="Delete entry">${I('trash')}</button></td></tr>`).join('') : `<tr><td colspan="4" class="g-muted">No entries yet. Starting weight: 69 kg.</td></tr>`}</tbody></table></div></div>
    <div class="card pad"><h2 class="g-h2">Goal: visible abs by mid-March</h2>
      <div class="banner warn" style="margin:8px 0 14px">Abs become visible mostly through lower body fat, so food matters more than extra crunches. At 69 kg and 170 cm, aim to lose about 0.25-0.5 kg a week. In 11 weeks that's roughly 3-5 kg. Whether that's enough depends on your current body fat. If your waist and photos stop changing for 2 weeks, cut about 150 kcal. Don't go below about 1,800 kcal. If you have any medical condition or pain, check with a doctor first.</div>
      <h3 class="g-h3">Nutrition basics</h3><ul class="g-ul"><li>Calories: about 2,000-2,100 kcal/day (estimated maintenance is about 2,450; adjust using your weekly trend)</li><li>Protein: 120-140 g/day (eggs, chicken, fish, paneer, dal, curd, whey if you use it)</li><li>Mostly whole foods; limit sugar, fried snacks and late-night eating</li><li>Sleep 7-8 hours. Poor sleep makes fat loss harder.</li></ul>
      <h3 class="g-h3">Progression rules</h3><ul class="g-ul"><li>If all sets feel easy for 2 sessions, add 2 reps or move to the harder variation</li><li>Good form first; stop 1-2 reps before form breaks</li><li>No pull-up bar? Do rows under a sturdy table and towel rows on a door</li><li>Sharp pain = stop that exercise</li></ul></div></div>
    <div class="card pad" style="margin-top:16px"><h2 class="g-h2">Weekly schedule</h2><div class="table-wrap"><table class="t"><thead><tr><th>Day</th><th>Gym / Home</th><th>Calisthenics plan</th></tr></thead><tbody>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n, i) => `<tr><td>${n}</td><td>${WL_WEEK[i] ? esc(WL[WL_WEEK[i]].n) : 'Rest'}</td><td>${esc(WEEKPLAN[i].n)}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="g-h3">Gym → home swaps</h3><p class="g-muted">Home equipment: a pull-up bar, a set of resistance bands (light to heavy) and a backpack loaded with books or water bottles (10-20 kg). To match gym intensity, take every set to 1-2 reps short of failure. When you go past the top of the rep range, add backpack weight, use a heavier band, or slow the lowering to 3 seconds.</p>
      ${Object.values(WL).map(D => `<details class="g-details"><summary>${esc(D.n)}</summary><div class="table-wrap"><table class="t g-table"><thead><tr><th>Gym</th><th>Home alternative</th><th>Sets × reps</th></tr></thead><tbody><tr><td>${esc(D.warm[0])}</td><td>${esc(D.warm[1])}</td><td>—</td></tr>${D.ex.map(e => `<tr><td>${esc(e[0])}</td><td>${esc(e[3])}</td><td>${e[1]} × ${esc(e[2])}</td></tr>`).join('')}</tbody></table></div></details>`).join('')}</div>`;
  return h;
}
function subHabits() {
  const d = G.cur.habits; const custom = st().custom_habits || [];
  return `<div class="card pad" style="margin-bottom:16px">${daynav('habits')}</div>
    <div class="grid cols-main"><div class="card pad"><h2 class="g-h2">Daily habits · ${esc(fmt(d))}</h2>${progress('habits', d)}${checklist('habits', d)}
      <form data-gform="habit-add" class="g-inline"><input class="input" name="title" maxlength="80" required placeholder="Add your own habit…" aria-label="New habit"><button class="btn primary">${I('plus')} Add</button></form>
      ${custom.length ? `<div class="g-chips" style="margin-top:10px">${custom.map((x, i) => `<span class="pill muted">${esc(x)} <button type="button" class="g-x" data-gact="hdel" data-i="${i}" aria-label="Remove habit ${esc(x)}">✕</button></span>`).join('')}</div><p class="g-muted">Removing a habit shifts the ticks of habits added after it, so remove them only when needed.</p>` : ''}</div>
    <div class="card pad"><h2 class="g-h2">Last 28 days</h2>${heat('habits', addD(todayISO(), -27), 28)}</div></div>`;
}
function subPlan() {
  const s = st();
  return `<div class="grid cols-even"><div class="card pad"><h2 class="g-h2">Plan dates</h2>
      <form data-gform="gsettings"><div class="grid-2"><div class="field"><label>STUDY PLAN START</label><input class="input" type="date" name="study_start" value="${esc(s.study_start)}" required></div>
      <div class="field"><label>FITNESS GOAL DATE</label><input class="input" type="date" name="fit_end" value="${esc(s.fit_end)}" required></div></div>
      <div class="field"><label>DEFAULT WORKOUT MODE</label><select class="input" name="fit_mode">${Object.keys(MODES).map(k => `<option value="${k}"${k === (s.fit_mode || 'gym') ? ' selected' : ''}>${esc(MODES[k])}</option>`).join('')}</select></div>
      <p class="g-muted">The 12 weeks run ${esc(fmt(s.study_start))} → ${esc(fmt(addD(s.study_start, PLAN_DAYS - 1)))}. Changing the start date moves every later day with it; ticks stay on the calendar dates where you made them.</p>
      <div class="form-error"></div><button class="btn primary">Save plan</button></form></div>
    <div class="card pad"><h2 class="g-h2">Start fresh</h2><p class="g-muted">Clears every study, fitness and habit tick, rep log and check-in. Your money, goals and tasks are not touched.</p><button class="btn danger" data-gact="reset">Clear all growth progress</button>
      <h2 class="g-h2" style="margin-top:22px">Ask Mono</h2><p class="g-muted">You can also update this tab by chat: “mark today's study done”, “done 2 hours of study”, “log pull-ups 10 8 8”, “weight 68.4”, or “what's pending today?”.</p></div></div>`;
}

export function pageGrowth() {
  const t = todayISO(); for (const k of Object.keys(G.cur)) if (!G.cur[k]) G.cur[k] = t;
  const head = `<div class="heading"><div><p class="eyebrow">Growth · AI Engineer · Fitness · Habits</p><h1>Grow a little every day.</h1><p>12-week AI Engineer plan from ${esc(L.prettyDate(st().study_start))} · fitness goal ${esc(L.prettyDate(st().fit_end))}</p></div></div>`;
  if (G.missing) return head + `<div class="card pad"><div class="empty"><span class="big">🌱</span><b>One small setup step left.</b><br>Open Supabase → SQL Editor → New query, paste the whole of <b>supabase/growth.sql</b> and click Run. Then refresh this page.</div></div>`;
  if (!G.ready) return head + `<div class="card pad"><div class="empty">${G.error ? esc(G.error) : 'Loading…'}</div></div>`;
  const sub = `<div style="margin-bottom:16px"><div class="seg">${[['today', 'Today'], ['study', 'Study'], ['fitness', 'Fitness'], ['habits', 'Habits'], ['plan', 'Plan']].map(([k, l]) => `<button type="button" class="${G.sub === k ? 'active' : ''}" data-gact="sub" data-s="${k}">${l}</button>`).join('')}</div></div>`;
  const body = { today: subToday, study: subStudy, fitness: subFitness, habits: subHabits, plan: subPlan }[G.sub] || subToday;
  return head + sub + body();
}

// Compact card for the Overview page
export function overviewCard() {
  if (!G.ready) return '';
  const t = todayISO(); const s = studyFor(t);
  const line = (k, label) => { const p = pct(k, t); return p === null ? '' : `<div class="budget-row"><div class="top"><b>${label}</b><span>${Math.round(p * 100)}%</span></div><div class="track"><span style="width:${(p * 100).toFixed(1)}%"></span></div></div>`; };
  return `<div class="card"><div class="card-head"><div><h2>Growth today</h2><p>${s ? `Week ${s.w + 1} · ${esc(s.day[0])}` : 'Study · fitness · habits'}</p></div><button class="btn sm" data-nav="growth">Open ${I('right')}</button></div><div class="card-body">${line('study', 'Study')}${line('fitness', 'Fitness')}${line('habits', 'Habits')}</div></div>`;
}

// ---------- events ----------
async function setCheck(kind, iso, i, val) { const d = touch(iso); const k = ckey(kind, iso); d.c[k] = d.c[k] || {}; if (val) d.c[k][i] = true; else delete d.c[k][i]; }
function guard(fn) { Promise.resolve().then(fn).catch(e => { console.error(e); api.toast(api.friendlyError(e), true); api.render(); }); }
function onClick(e) {
  const el = e.target.closest('[data-gact]'); if (!el || el.tagName === 'INPUT') return;
  const a = el.dataset.gact; e.preventDefault();
  switch (a) {
    case 'sub': G.sub = el.dataset.s; if (api.page() !== 'growth') api.go('growth'); else { api.render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } break;
    case 'nav': { const k = el.dataset.k, s = +el.dataset.step; G.cur[k] = s === 0 ? todayISO() : addD(G.cur[k] || todayISO(), s); api.render(); break; }
    case 'jump': { const k = el.dataset.k; G.cur[k] = el.dataset.d; G.sub = k; api.render(); window.scrollTo({ top: 0, behavior: 'smooth' }); break; }
    case 'mode': { const d = touch(G.cur.fitness); d.mode = el.dataset.m; persist(G.cur.fitness); api.render(); break; }
    case 'defmode': guard(async () => { await saveSettings({ fit_mode: el.dataset.m }); const d = touch(G.cur.fitness); delete d.mode; persist(G.cur.fitness); api.toast('Default workout mode saved'); api.render(); }); break;
    case 'mdel': { const d = touch(el.dataset.d); delete d.m; persist(el.dataset.d); api.render(); break; }
    case 'hdel': { const i = +el.dataset.i; const list = [...(st().custom_habits || [])]; const name = list[i]; if (name !== undefined && confirm(`Remove the habit “${name}”?`)) guard(async () => { list.splice(i, 1); await saveSettings({ custom_habits: list }); api.render(); }); break; }
    case 'reset': if (confirm('Clear ALL growth progress (study, fitness, habits, rep logs and check-ins)? This cannot be undone.')) guard(async () => {
      const { error } = await api.sb().from('growth_days').delete().eq('user_id', api.userId()); if (error) throw error; G.days = {}; api.toast('Growth progress cleared — fresh start ✦'); api.render(); }); break;
  }
}
function onChange(e) {
  const el = e.target; const a = el.dataset && el.dataset.gact; if (!a) return;
  if (a === 'check') { setCheck(el.dataset.k, el.dataset.d, +el.dataset.i, el.checked); persist(el.dataset.d); api.render(); return; }
  if (a === 'pick' && el.value && L.isISODate(el.value)) { G.cur[el.dataset.k] = el.value; api.render(); return; }
  if (a === 'log') {
    const iso = el.dataset.d; const d = touch(iso); const mode = lkey(iso); d.logs = d.logs || {}; d.logs[mode] = d.logs[mode] || {};
    const Lg = d.logs[mode][el.dataset.x] = d.logs[mode][el.dataset.x] || { r: [], w: '' };
    const v = el.value === '' ? '' : String(Math.max(0, Math.min(9999, parseFloat(el.value) || 0)));
    if (el.dataset.set === 'w') Lg.w = v; else Lg.r[+el.dataset.set] = v;
    persist(iso);
  }
}
function onSubmit(e) {
  const form = e.target.closest('form[data-gform]'); if (!form) return; e.preventDefault();
  const fd = {}; new FormData(form).forEach((v, k) => { fd[k] = typeof v === 'string' ? v.trim() : v; });
  const err = m => { const x = form.querySelector('.form-error'); if (x) x.textContent = m; else api.toast(m, true); };
  switch (form.dataset.gform) {
    case 'measure': {
      const w = parseFloat(fd.w), wa = parseFloat(fd.waist); const ok = v => (Number.isFinite(v) && v > 0 && v < 400 ? String(v) : '');
      if (!L.isISODate(fd.day) || (!ok(w) && !ok(wa))) return err('Enter a date and a weight or waist value.');
      const d = touch(fd.day); d.m = { w: ok(w), waist: ok(wa) }; guard(async () => { await saveNow(fd.day); api.toast('Check-in saved'); api.render(); }); break;
    }
    case 'habit-add': if (fd.title) guard(async () => { await saveSettings({ custom_habits: [...(st().custom_habits || []), fd.title.slice(0, 80)] }); api.render(); }); break;
    case 'gsettings': {
      if (!L.isISODate(fd.study_start) || !L.isISODate(fd.fit_end)) return err('Pick valid dates.');
      if (fd.fit_end <= fd.study_start) return err('The fitness goal date must be after the start date.');
      guard(async () => { await saveSettings({ study_start: fd.study_start, fit_end: fd.fit_end, fit_mode: MODES[fd.fit_mode] ? fd.fit_mode : 'gym' }); api.toast('Plan saved'); api.render(); }); break;
    }
  }
}
export function initGrowth(a) { api = a; document.addEventListener('click', onClick); document.addEventListener('change', onChange); document.addEventListener('submit', onSubmit); }

// ---------- chat integration ----------
export function chatContext(iso = todayISO()) {
  if (!G.ready) return null;
  const s = studyFor(iso); const f = fitFor(iso);
  const exercises = f && f.type ? WL[f.type].ex.map(e => (f.mode === 'home' ? e[3] : e[0])) : [];
  return { plan_day: s ? `Week ${s.w + 1}, day ${s.i + 1} of ${PLAN_DAYS}` : null, study_topic: s ? s.day[0] : null, study_tasks: tasksFor('study', iso),
    workout: f ? `${MODES[f.mode]} · ${f.plan.n}` : null, workout_items: f ? f.tasks : [], exercises, habits: habitTasks() };
}
export function rulesContext(iso = todayISO()) {
  if (!G.ready) return null;
  const f = fitFor(iso);
  return { study: tasksFor('study', iso), fitness: tasksFor('fitness', iso), habits: habitTasks(), exercises: f && f.type ? WL[f.type].ex.map((e, x) => ({ x, gym: e[0], home: e[3] })) : [] };
}
export function todaySummary(iso = todayISO()) {
  if (G.missing) return 'The Growth tab needs a one-time setup: run supabase/growth.sql in Supabase.';
  if (!G.ready) return 'Growth data is still loading.';
  const out = []; const s = studyFor(iso); const f = fitFor(iso);
  const pend = kind => { const c = checksOf(kind, iso); return tasksFor(kind, iso).filter((_, i) => !c[i]); };
  const when = iso === todayISO() ? 'Today' : L.prettyDate(iso);
  if (s) { const p = pend('study'); out.push(`📚 ${when} · Week ${s.w + 1}, day ${s.i + 1}: ${s.day[0]}\n${p.length ? 'Pending:\n' + p.map(x => '• ' + x).join('\n') : 'All study tasks done ✓'}`); }
  else out.push(diff(iso, st().study_start) < 0 ? `📚 The study plan starts on ${L.prettyDate(st().study_start)}.` : '📚 The 12-week study plan is complete.');
  if (f) { const p = pend('fitness'); out.push(`💪 ${MODES[f.mode]} · ${f.plan.n}: ${p.length ? `${p.length} item${p.length === 1 ? '' : 's'} left${f.type ? ` (${p.slice(0, 4).join('; ')}${p.length > 4 ? '…' : ''})` : ''}` : 'done ✓'}`); }
  const hp = pend('habits'); out.push(`✅ Habits: ${habitTasks().length - hp.length} of ${habitTasks().length} done${hp.length && hp.length <= 4 ? ' — left: ' + hp.join('; ') : ''}`);
  return out.join('\n\n');
}
function matchItem(kind, iso, name) {
  const list = tasksFor(kind, iso).map((t, i) => ({ name: t, i }));
  const hit = L.findByName(list, name); return hit || null;
}
export function describeAction(a) {
  switch (a.type) {
    case 'growth_check': return `${a.done === false ? 'Untick' : 'Tick'} ${a.all ? `all ${AREAS[a.area] ? AREAS[a.area].toLowerCase() : 'growth'} items` : `“${a.item}”`}${a.area && !a.all ? ` in ${AREAS[a.area]}` : ''} · ${L.prettyDate(a.date)}`;
    case 'growth_log': return `Log ${a.exercise}: ${a.reps.join(' / ')} reps${a.weight ? ` · ${a.weight} kg` : ''} · ${L.prettyDate(a.date)}`;
    case 'growth_measure': return `Check-in ${L.prettyDate(a.date)}:${a.weight ? ` weight ${a.weight} kg` : ''}${a.waist ? ` waist ${a.waist} cm` : ''}`;
    default: return a.type;
  }
}
export async function executeAction(a) {
  if (G.missing) throw new Error('Run supabase/growth.sql in Supabase first');
  if (!G.ready) throw new Error('Growth data is not loaded yet');
  const iso = a.date;
  if (a.type === 'growth_check') {
    const val = a.done !== false;
    if (a.all) {
      const areas = a.area ? [a.area] : ['study', 'fitness', 'habits']; let n = 0;
      for (const k of areas) tasksFor(k, iso).forEach((_, i) => { setCheck(k, iso, i, val); n++; });
      if (!n) throw new Error(`Nothing scheduled for ${a.area ? AREAS[a.area].toLowerCase() : 'growth'} on ${L.prettyDate(iso)}`);
      await saveNow(iso); return `${val ? 'Ticked' : 'Unticked'} ${n} ${a.area ? AREAS[a.area].toLowerCase() : 'growth'} item${n === 1 ? '' : 's'}`;
    }
    const areas = a.area ? [a.area] : ['study', 'habits', 'fitness'];
    for (const k of areas) { const m = matchItem(k, iso, a.item); if (m) { setCheck(k, iso, m.i, val); await saveNow(iso); return `${val ? 'Ticked' : 'Unticked'} “${m.name}” (${AREAS[k]})`; } }
    throw new Error(`No ${a.area ? AREAS[a.area].toLowerCase() + ' ' : ''}item like “${a.item}” on ${L.prettyDate(iso)}`);
  }
  if (a.type === 'growth_log') {
    const f = fitFor(iso); if (!f || !f.type || f.mode === 'cali') throw new Error(`No gym or home workout with rep logs on ${L.prettyDate(iso)}`);
    const list = WL[f.type].ex.map((e, x) => ({ name: e[0], alt: e[3], x }));
    const hit = L.findByName(list, a.exercise) || L.findByName(list, a.exercise, 'alt'); if (!hit) throw new Error(`“${a.exercise}” isn't in today's ${f.plan.n}`);
    const d = touch(iso); const mode = lkey(iso); d.logs = d.logs || {}; d.logs[mode] = d.logs[mode] || {};
    const Lg = d.logs[mode][hit.x] = d.logs[mode][hit.x] || { r: [], w: '' };
    Lg.r = a.reps.slice(0, WL[f.type].ex[hit.x][1]).map(String); if (a.weight) Lg.w = String(a.weight);
    setCheck('fitness', iso, hit.x + 1, true); await saveNow(iso);
    return `Logged ${f.mode === 'home' ? hit.alt : hit.name}: ${Lg.r.join(' / ')}${Lg.w ? ` · ${Lg.w} kg` : ''} and ticked it`;
  }
  if (a.type === 'growth_measure') {
    const d = touch(iso); d.m = { ...(d.m || {}), ...(a.weight ? { w: String(a.weight) } : {}), ...(a.waist ? { waist: String(a.waist) } : {}) };
    await saveNow(iso); return `Check-in saved for ${L.prettyDate(iso)}`;
  }
  throw new Error('Unsupported growth action');
}
export function backup() { return { settings: G.settings, days: G.days }; }
