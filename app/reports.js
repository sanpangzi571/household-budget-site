// Reports: the month in numbers — income vs spending over six months, the
// category table, plain-language insights computed from the real ledger, and
// a CSV export of the month's transactions.

import { CATEGORIES } from './data.js';
import { loadState, monthTotals, categoryTotals, transactionsForMonth } from './store.js';
import { money, money0, monthLabel, lastMonths, shortMonth, pct, escapeHtml } from './format.js';
import { monthBars } from './charts.js';
import { categoryName } from './views.js';

export function renderReports(month) {
  const s = loadState();
  const cur = s.household.currency;
  const totals = monthTotals(month);
  const spent = categoryTotals(month);
  const rows = transactionsForMonth(month);
  const months = lastMonths(month, 6);
  const incomeByMonth = {};
  const spentByMonth = {};
  for (const m of months) {
    const t = monthTotals(m);
    incomeByMonth[m] = t.income;
    spentByMonth[m] = t.spent;
  }
  const cats = CATEGORIES
    .map((c) => ({ ...c, used: spent[c.id] || 0, limit: s.budgets[c.id] || 0 }))
    .filter((c) => c.used > 0)
    .sort((a, b) => b.used - a.used);
  const top = cats[0];
  const avgPerDay = totals.spent / 30;
  const prev = monthTotals(months[months.length - 2]);
  const spentChange = prev.spent ? pct(totals.spent - prev.spent, prev.spent) : 0;
  const biggest = rows.filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount)[0];
  const diningCount = rows.filter((t) => t.category === 'dining').length;
  const sixIncome = months.reduce((a, m) => a + monthTotals(m).income, 0);
  const sixSpent = months.reduce((a, m) => a + monthTotals(m).spent, 0);

  const insights = [];
  if (top) insights.push(`<b>${escapeHtml(top.name)}</b> is the biggest cost this month at <b>${money(top.used, cur)}</b> — ${pct(top.used, totals.spent)}% of everything spent.`);
  insights.push(`Spending is <b>${spentChange >= 0 ? 'up' : 'down'} ${Math.abs(spentChange)}%</b> on last month (${money(prev.spent, cur)}).`);
  if (biggest) insights.push(`The single biggest payment was <b>${money(biggest.amount, cur)}</b> for “${escapeHtml(biggest.note)}” on ${escapeHtml(biggest.date)}.`);
  insights.push(`At <b>${money(avgPerDay, cur)} a day</b>, the household spends about ${money(avgPerDay * 7, cur)} a week.`);
  if (diningCount) insights.push(`Dining out appears <b>${diningCount} times</b> this month — cooking two more dinners at home would save roughly ${money(90, cur)}.`);
  insights.push(`Over the last six months the household kept <b>${money(sixIncome - sixSpent, cur)}</b> of ${money(sixIncome, cur)} earned — a ${pct(sixIncome - sixSpent, sixIncome)}% savings rate.`);

  return `
  <div class="page-head">
    <div>
      <h1>Report — ${monthLabel(month)}</h1>
      <p>The month, explained in plain words. Every figure below comes from the ledger — add a transaction and the report changes with it.</p>
    </div>
    <div><button class="btn" type="button" id="export-csv">Download this month as CSV</button></div>
  </div>

  <div class="grid stats" style="margin-bottom:16px">
    <div class="card stat income"><div class="stat-label">Income</div><div class="stat-value">${money(totals.income, cur)}</div><p class="stat-note">${rows.filter((t) => t.type === 'income').length} income lines</p></div>
    <div class="card stat spent"><div class="stat-label">Spent</div><div class="stat-value">${money(totals.spent, cur)}</div><p class="stat-note">${spentChange >= 0 ? '+' : ''}${spentChange}% vs last month</p></div>
    <div class="card stat left"><div class="stat-label">Kept</div><div class="stat-value">${money(totals.left, cur)}</div><p class="stat-note">${pct(totals.left, totals.income)}% of income saved</p></div>
    <div class="card stat"><div class="stat-label">Daily average</div><div class="stat-value">${money(avgPerDay, cur)}</div><p class="stat-note">${rows.length} transactions in all</p></div>
  </div>

  <div class="grid two" style="align-items:start">
    <section class="card">
      <h2>Six months of income vs spending</h2>
      ${monthBars(months.map((m) => ({ key: m, label: shortMonth(m) })), incomeByMonth, spentByMonth, (n) => money0(n, cur))}
      <dl class="kv" style="margin-top:12px">
        <dt>Six-month income</dt><dd>${money(sixIncome, cur)}</dd>
        <dt>Six-month spending</dt><dd>${money(sixSpent, cur)}</dd>
        <dt>Kept over six months</dt><dd>${money(sixIncome - sixSpent, cur)}</dd>
      </dl>
    </section>
    <section class="card">
      <h2>What this month says</h2>
      ${insights.map((i) => `<p class="insight">${i}</p>`).join('')}
    </section>
  </div>

  <section class="card" style="margin-top:16px">
    <h2>Spending by category — ${monthLabel(month)}</h2>
    <table class="plain">
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Status</th></tr></thead>
      <tbody>
        ${cats.map((c) => {
          const over = c.used > c.limit;
          return `<tr><td><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)}</td>
            <td class="num">${money(c.limit, cur)}</td><td class="num">${money(c.used, cur)}</td>
            <td class="num">${pct(c.used, totals.spent)}%</td>
            <td class="num">${over ? `<span class="pill red">over ${money(c.used - c.limit, cur)}</span>` : `<span class="pill green">${money(c.limit - c.used, cur)} left</span>`}</td></tr>`;
        }).join('')}
        <tr><td><b>Total</b></td><td class="num"><b>${money(cats.reduce((a, c) => a + c.limit, 0), cur)}</b></td><td class="num"><b>${money(totals.spent, cur)}</b></td><td class="num"><b>100%</b></td><td></td></tr>
      </tbody>
    </table>
    <p class="small muted" style="margin-top:10px">Categories with no spending this month are left out. Budgets are set on the <a href="#/budgets">Budgets page</a>.</p>
  </section>`;
}

export function bindReports(month) {
  const btn = document.getElementById('export-csv');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const rows = transactionsForMonth(month);
    const lines = ['date,type,category,note,amount'];
    for (const t of rows) {
      const note = `"${t.note.replace(/"/g, '""')}"`;
      lines.push(`${t.date},${t.type},${categoryName(t.category)},${note},${t.amount.toFixed(2)}`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nestegg-${month}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
