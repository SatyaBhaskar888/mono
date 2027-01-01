// MONO — Excel workbook export (ExcelJS loaded on demand from CDN)
import * as L from './logic.js?v=2';
const EXCELJS_URLS = ['https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', 'https://unpkg.com/exceljs@4.4.0/dist/exceljs.min.js'];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = () => resolve(); s.onerror = () => { s.remove(); reject(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
}
async function getExcelJS() {
  if (window.ExcelJS) return window.ExcelJS;
  let lastErr;
  for (const u of EXCELJS_URLS) { try { await loadScript(u); if (window.ExcelJS) return window.ExcelJS; } catch (e) { lastErr = e; } }
  throw lastErr || new Error('Excel library unavailable. Check your internet connection.');
}

const TEAL = 'FF0E9F91', NAVY = 'FF0F1B29', SOFT = 'FFE3F6F1', MONEY = '"₹"#,##0.00';
function styleHeader(row) {
  row.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TEAL } }; c.alignment = { vertical: 'middle' }; });
  row.height = 20;
}
function title(ws, text, sub) {
  ws.addRow([text]).font = { bold: true, size: 16, color: { argb: NAVY } };
  if (sub) ws.addRow([sub]).font = { italic: true, color: { argb: 'FF6A7A88' } };
  ws.addRow([]);
}
function widths(ws, arr) { arr.forEach((w, i) => { ws.getColumn(i + 1).width = w; }); }

export async function exportWorkbook(S, year) {
  const ExcelJS = await getExcelJS();
  const wb = new ExcelJS.Workbook(); wb.creator = 'MONO'; wb.created = new Date();
  const cats = S.categories; const catName = id => (cats.find(c => c.id === id) || {}).name || 'Uncategorised';
  const cardName = id => (S.cards.find(c => c.id === id) || {}).name || '';
  const series = L.monthlySeries(S.transactions, year);
  const yearTx = L.inYear(S.transactions, year); const yt = L.totals(yearTx);

  // Annual summary
  const ws = wb.addWorksheet('Annual Summary', { views: [{ showGridLines: false }] });
  title(ws, `MONO — ${year} annual summary`, `Generated ${L.prettyDate(L.toISO(new Date()))}`);
  [['Total income', yt.income], ['Total expenses', yt.expense], ['Net saved', yt.net], ['Savings rate', yt.rate === null ? '—' : yt.rate / 100], ['Credit card spend', yt.credit]].forEach(([k, v]) => {
    const r = ws.addRow([k, v]); r.getCell(1).font = { bold: true };
    r.getCell(2).numFmt = k === 'Savings rate' ? '0.0%' : MONEY;
  });
  ws.addRow([]);
  styleHeader(ws.addRow(['Month', 'Income', 'Expenses', 'Net saved', 'Savings rate', 'Credit card', 'Transactions']));
  series.forEach((t, i) => {
    const r = ws.addRow([L.MONTHS[i], t.income, t.expense, t.net, t.rate === null ? null : t.rate / 100, t.credit, t.count]);
    [2, 3, 4, 6].forEach(c => { r.getCell(c).numFmt = MONEY; }); r.getCell(5).numFmt = '0.0%';
  });
  const tr = ws.addRow(['Total', yt.income, yt.expense, yt.net, yt.rate === null ? null : yt.rate / 100, yt.credit, yt.count]);
  tr.font = { bold: true }; tr.eachCell(c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SOFT } }; });
  [2, 3, 4, 6].forEach(c => { tr.getCell(c).numFmt = MONEY; }); tr.getCell(5).numFmt = '0.0%';
  ws.addRow([]);
  styleHeader(ws.addRow(['Category', 'Spent in year', 'Share', 'Monthly budget']));
  for (const c of L.byCategory(yearTx, cats)) { const r = ws.addRow([c.name, c.amount, c.pct / 100, c.budget ?? null]); r.getCell(2).numFmt = MONEY; r.getCell(3).numFmt = '0.0%'; r.getCell(4).numFmt = MONEY; }
  widths(ws, [24, 16, 16, 16, 14, 16, 14]);

  // One sheet per month
  L.MONTHS.forEach((name, i) => {
    const m = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 7 }] });
    const tx = L.inMonth(S.transactions, year, i).sort((a, b) => a.txn_date.localeCompare(b.txn_date));
    const t = L.totals(tx);
    m.addRow([`${name} ${year}`]).font = { bold: true, size: 15, color: { argb: NAVY } };
    const r1 = m.addRow(['Income', t.income, 'Expenses', t.expense, 'Net saved', t.net]);
    const r2 = m.addRow(['Credit card', t.credit, 'Savings rate', t.rate === null ? null : t.rate / 100, 'Transactions', t.count]);
    [r1, r2].forEach(r => { [1, 3, 5].forEach(c => { r.getCell(c).font = { bold: true, color: { argb: 'FF4A5A6A' } }; }); });
    [2, 4, 6].forEach(c => { r1.getCell(c).numFmt = MONEY; }); r2.getCell(2).numFmt = MONEY; r2.getCell(4).numFmt = '0.0%';
    m.addRow([]); m.addRow([]); m.addRow([]);
    styleHeader(m.addRow(['Date', 'Type', 'Description', 'Category', 'Payment method', 'Card', 'Amount', 'Notes']));
    if (!tx.length) m.addRow(['No transactions recorded']).font = { italic: true, color: { argb: 'FF8A97A5' } };
    for (const x of tx) {
      const r = m.addRow([L.fromISO(x.txn_date), x.type === 'income' ? 'Income' : 'Expense', x.description, catName(x.category_id), x.payment_method, cardName(x.card_id), x.type === 'income' ? Number(x.amount) : -Number(x.amount), x.notes || '']);
      r.getCell(1).numFmt = 'dd-mmm-yyyy'; r.getCell(7).numFmt = MONEY + ';[Red]-' + MONEY;
    }
    m.addRow([]);
    styleHeader(m.addRow(['Category summary', 'Spent', 'Share', 'Budget', 'Budget used']));
    for (const c of L.byCategory(tx, cats)) {
      const r = m.addRow([c.name, c.amount, c.pct / 100, c.budget ?? null, c.budget ? c.amount / c.budget : null]);
      r.getCell(2).numFmt = MONEY; r.getCell(3).numFmt = '0.0%'; r.getCell(4).numFmt = MONEY; r.getCell(5).numFmt = '0%';
    }
    widths(m, [16, 11, 30, 20, 17, 18, 15, 30]);
  });

  // Categories
  const wc = wb.addWorksheet('Categories');
  styleHeader(wc.addRow(['Category', 'Type', 'Monthly budget', `Spent in ${year}`, 'Keywords']));
  for (const c of cats) { const spent = L.totals(yearTx.filter(t => t.category_id === c.id && t.type === c.kind)); const r = wc.addRow([c.name, c.kind, c.monthly_budget ?? null, c.kind === 'income' ? spent.income : spent.expense, (c.keywords || []).join(', ')]); r.getCell(3).numFmt = MONEY; r.getCell(4).numFmt = MONEY; }
  widths(wc, [24, 10, 16, 16, 60]);

  // Credit cards
  const wk = wb.addWorksheet('Credit Cards');
  styleHeader(wk.addRow(['Card', 'Bank', 'Last 4', 'Limit', `Spent in ${year}`, 'Total spent', 'Total paid', 'Outstanding', 'Statement day', 'Due day']));
  const today = new Date();
  for (const c of S.cards) {
    const s = L.cardSummary(c, S.transactions, S.payments, today);
    const spentYear = L.totals(yearTx.filter(t => t.card_id === c.id)).expense;
    const r = wk.addRow([c.name, c.bank || '', c.last4 || '', c.credit_limit ?? null, spentYear, s.totalSpent, s.totalPaid, s.outstanding, c.statement_day ?? '', c.due_day ?? '']);
    [4, 5, 6, 7, 8].forEach(i => { r.getCell(i).numFmt = MONEY; });
  }
  widths(wk, [22, 14, 8, 14, 16, 14, 14, 14, 14, 10]);

  // Goals
  const wg = wb.addWorksheet('Goals');
  styleHeader(wg.addRow(['Goal', 'Type', 'Period', 'Target', 'Current', 'Progress', 'Expected by today', 'Status', 'Reward', 'Reward unlocked']));
  const gctx = { transactions: S.transactions, goals: S.goals, goalLogs: S.goalLogs, milestones: S.milestones, completions: S.completions };
  for (const g of S.goals.filter(g => g.year === year)) {
    const p = L.goalProgress(g, gctx, today);
    const r = wg.addRow([g.title, L.GOAL_TYPES[g.goal_type], g.period === 'monthly' ? `${L.MONTHS[g.month - 1]} ${g.year}` : `${g.year}`, p.target, p.current, p.pct / 100, p.expected / 100, p.status, g.reward || '', p.rewardUnlocked ? 'Yes' : 'No']);
    if (g.goal_type === 'money') { r.getCell(4).numFmt = MONEY; r.getCell(5).numFmt = MONEY; }
    r.getCell(6).numFmt = '0%'; r.getCell(7).numFmt = '0%';
  }
  widths(wg, [32, 11, 16, 14, 14, 10, 16, 12, 24, 15]);

  // Tasks
  const wt = wb.addWorksheet('Tasks');
  styleHeader(wt.addRow(['Task', 'Frequency', 'Due date', 'Done (current period)', `Completions in ${year}`, 'Current streak']));
  for (const t of S.tasks) {
    const n = S.completions.filter(c => c.task_id === t.id && String(c.done_on).startsWith(year + '-')).length;
    wt.addRow([t.title, t.frequency === 'once' ? 'To-do' : t.frequency, t.due_date ? L.fromISO(t.due_date) : '', L.isTaskDone(t, S.completions, today) ? 'Yes' : 'No', n, L.taskStreak(t, S.completions, today)]).getCell(3).numFmt = 'dd-mmm-yyyy';
  }
  widths(wt, [36, 12, 14, 20, 20, 14]);

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = `MONO-${year}.xlsx`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
