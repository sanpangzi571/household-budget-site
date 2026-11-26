// Dashboard: the month at a glance — income vs spending, the category donut,
// six months of bars, budget watch, goals snapshot and recent transactions.

import { CATEGORIES } from './data.js';
import { loadState, monthTotals, categoryTotals, transactionsForMonth, budgetStatus, totalBudgeted } from './store.js';
import { money, money0, monthLabel, lastMonths, shortMonth, pct, escapeHtml } from './format.js';
import { donut, monthBars } from './charts.js';
import { statCard, txnRow, categoryName, emptyState } from './views.js';

export function renderDashboard(month) {
  const s = loadState();
  const cur = s.household.currency;
  const totals = monthTotals(month);
  const spent = categoryTotals(month);
  const budgets = budgetStatus(month);
  const over = budgets.filter((b) => b.used > b.limit);
  const under = budgets.filter((b) => b.used <= b.limit);
  const savingsRate = totals.income > 0 ? pct(totals.left, totals.income) : 0;
  const recent = transactionsForMonth(month).slice(0, 6);
  const months = lastMonths(month, 6);
  const incomeByMonth = {};
  const spentByMonth = {};
  for (const m of months) {
    const t = monthTotals(m);
    incomeByMonth[m] = t.income;
    spentByMonth[m] = t.spent;
  }
  const donutSegments = CATEGORIES
    .map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color }))
    .filter((seg) => seg.value > 0)
    .sort((a, b) => b.value - a.value);
  const topBudgets = [...budgets].sort((a, b) => b.used / b.limit - a.used / a.limit).slice(0, 4);
  const activeGoals = s.goals.filter((g) => g.saved < g.target);
  const goalSaved = s.goals.reduce((a, g) => a + Math.min(g.saved, g.target), 0);
  const goalTarget = s.goals.reduce((a, g) => a + g.target, 0);

  return `
  <section class="hero">
    <div>
      <h1>${escapeHtml(s.household.name)} — ${monthLabel(month)}</h1>
      <p class="lede">Two salaries in, rent and groceries out, and the kids' piano lessons on the 2nd. Here is exactly where the month stands.</p>
    </div>
    <div class="hero-figure">
      <div class="lbl">Left to spend this month</div>
      <div class="big">${money(totals.left, cur)}</div>
      <div class="lbl">of ${money(totals.income, cur)} income · <span class="good">${savingsRate}% saved</span></div>
    </div>
  </section>

  <div class="grid stats">
    ${statCard('income', 'Income', money(totals.income, cur), `${transactionsForMonth(month).filter((t) => t.type === 'income').length} paydays &amp; jobs in`)}
    ${statCard('spent', 'Spent', money(totals.spent, cur), `${money0(totals.spent / 30, cur)} a day on average`)}
    ${statCard('left', 'Left to spend', money(totals.left, cur), totals.left >= 0 ? 'On track — under income' : 'Over income this month')}
    ${statCard('', 'Savings goals', money(goalSaved, cur), `${activeGoals.length} goals still open of ${money(goalTarget, cur)}`)}
  </div>

  <div class="grid two" style="margin-top:16px">
    <section class="card">
      <h2>Where the money went <a class="more" href="#/reports">Full report →</a></h2>
      <div class="chart-wrap">
        ${donut(donutSegments)}
        <ul class="legend">
          ${donutSegments.slice(0, 7).map((seg) => `<li><span><span class="dot" style="background:${seg.color}"></span>${escapeHtml(seg.label)}</span><span class="lg-amt">${money(seg.value, cur)}</span></li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="card">
      <h2>Budget watch <a class="more" href="#/budgets">All budgets →</a></h2>
      <p class="small muted tight" style="margin-bottom:8px">Monthly plan: <b>${money(totalBudgeted(), cur)}</b> across ${budgets.length} categories.
      ${over.length ? `<span class="pill red">${over.length} over budget</span>` : '<span class="pill green">All within budget</span>'}</p>
      ${topBudgets.map((b) => {
        const usedPct = Math.min(100, Math.round((b.used / b.limit) * 100));
        const cls = b.used > b.limit ? 'over' : usedPct >= 85 ? 'warn' : '';
        const note = b.used > b.limit
          ? `<span class="over-txt">over by ${money(b.used - b.limit, cur)}</span>`
          : `<span class="under-txt">${money(b.remaining, cur)} left</span>`;
        return `<div class="budget-row">
          <div class="row-head"><span><span class="dot" style="background:${CATEGORIES.find((c) => c.id === b.category).color}"></span>${escapeHtml(categoryName(b.category))}</span><span class="spent">${money(b.used, cur)} <span class="muted small">/ ${money(b.limit, cur)}</span></span></div>
          <div class="meter" role="img" aria-label="${categoryName(b.category)} ${usedPct} percent of budget used"><span class="${cls}" style="width:${usedPct}%"></span></div>
          <div class="row-sub"><span>${usedPct}% of budget</span>${note}</div>
        </div>`;
      }).join('')}
    </section>
  </div>

  <div class="grid two" style="margin-top:16px">
    <section class="card">
      <h2>Six months: income vs spending</h2>
      ${monthBars(months.map((m) => ({ key: m, label: shortMonth(m) })), incomeByMonth, spentByMonth, (n) => money0(n, cur))}
    </section>
    <section class="card">
      <h2>Latest transactions <a class="more" href="#/transactions">See all →</a></h2>
      ${recent.length ? recent.map((t) => txnRow(t, cur, false)).join('') : emptyState('No transactions this month yet. Add the first one.')}
      <p style="margin:12px 0 0"><a class="btn small" href="#/transactions">Add a transaction</a></p>
    </section>
  </div>

  <section class="card" style="margin-top:16px">
    <h2>Savings goals <a class="more" href="#/goals">All goals →</a></h2>
    <div class="grid three">
      ${s.goals.slice(0, 3).map((g) => {
        const p = pct(Math.min(g.saved, g.target), g.target);
        return `<div class="goal-card">
          <div class="goal-top"><h3>${escapeHtml(g.name)}</h3><span class="pill ${p >= 100 ? 'green' : ''}">${p >= 100 ? 'Reached' : p + '% there'}</span></div>
          <div class="meter"><span style="width:${p}%"></span></div>
          <p class="tight small"><b>${money(g.saved, cur)}</b> saved of ${money(g.target, cur)} · due ${escapeHtml(g.deadline)}</p>
        </div>`;
      }).join('')}
    </div>
    ${under.length === budgets.length ? `<p class="notice tight" style="margin-top:14px">Every category is inside its budget this month — nice work, ${escapeHtml(s.household.name)}.</p>` : ''}
  </section>`;
}
