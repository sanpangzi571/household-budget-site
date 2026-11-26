// Budgets: one monthly limit per category, with a live progress bar against
// what the month has actually spent. Limits save to localStorage.

import { CATEGORIES, SUGGESTED_BUDGETS } from './data.js';
import { loadState, saveState, budgetStatus, totalBudgeted, monthTotals } from './store.js';
import { money, monthLabel, escapeHtml } from './format.js';
import { categoryName } from './views.js';

export function renderBudgets(month) {
  const s = loadState();
  const cur = s.household.currency;
  const status = budgetStatus(month);
  const totals = monthTotals(month);
  const totalLimit = totalBudgeted();
  const over = status.filter((b) => b.used > b.limit);
  const onTrack = status.length - over.length;

  return `
  <div class="page-head">
    <div>
      <h1>Budgets — ${monthLabel(month)}</h1>
      <p>Give every dollar a job before the month starts. Type a new monthly limit for any category and it saves on the spot — the bar, the dashboard and the reports follow it.</p>
    </div>
    <div>
      <span class="pill ${over.length ? 'red' : 'green'}">${over.length ? `${over.length} over budget` : 'All within budget'}</span>
    </div>
  </div>

  <div class="grid stats" style="margin-bottom:16px">
    <div class="card stat"><div class="stat-label">Total planned</div><div class="stat-value">${money(totalLimit, cur)}</div><p class="stat-note">across ${status.length} categories</p></div>
    <div class="card stat spent"><div class="stat-label">Spent so far</div><div class="stat-value">${money(totals.spent, cur)}</div><p class="stat-note">of ${money(totals.income, cur)} income</p></div>
    <div class="card stat left"><div class="stat-label">Still in the plan</div><div class="stat-value">${money(totalLimit - totals.spent, cur)}</div><p class="stat-note">${totalLimit - totals.spent >= 0 ? 'left across all budgets' : 'over the whole plan'}</p></div>
    <div class="card stat"><div class="stat-label">Categories on track</div><div class="stat-value">${onTrack} / ${status.length}</div><p class="stat-note">${over.length ? over.map((b) => categoryName(b.category)).join(', ') + ' over' : 'nothing over yet'}</p></div>
  </div>

  <section class="card">
    <h2>Monthly limits <span class="small muted">edit a number, it saves</span></h2>
    ${status.map((b) => {
      const cat = CATEGORIES.find((c) => c.id === b.category);
      const usedPct = Math.min(100, Math.round((b.used / b.limit) * 100));
      const cls = b.used > b.limit ? 'over' : usedPct >= 85 ? 'warn' : '';
      const note = b.used > b.limit
        ? `<span class="over-txt">over by ${money(b.used - b.limit, cur)} — trim ${money(b.used - b.limit, cur)} somewhere this month</span>`
        : usedPct >= 85
          ? `<span style="color:#8a5a10; font-weight:700">${money(b.remaining, cur)} left — nearly there</span>`
          : `<span class="under-txt">${money(b.remaining, cur)} left</span>`;
      return `<div class="budget-row">
        <div class="row-head">
          <span><span class="dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</span>
          <span class="inline-form" style="align-items:center">
            <span class="small muted">$</span>
            <input type="number" min="0" step="1" value="${b.limit}" data-budget="${b.category}" aria-label="Monthly budget for ${escapeHtml(cat.name)}" style="width:92px; padding:6px 8px; border:1px solid #cfc6ad; border-radius:8px;">
            <span class="small muted">/ mo</span>
          </span>
        </div>
        <div class="row-sub"><span>Spent ${money(b.used, cur)} · ${usedPct}% used</span>${note}</div>
        <div class="meter" role="img" aria-label="${escapeHtml(cat.name)} ${usedPct} percent of budget used"><span class="${cls}" style="width:${usedPct}%"></span></div>
      </div>`;
    }).join('')}
    <p style="margin:16px 0 0">
      <button class="btn ghost small" type="button" id="reset-budgets">Reset to suggested limits</button>
      <span class="small muted">Suggested limits add up to ${money(Object.values(SUGGESTED_BUDGETS).reduce((a, b) => a + b, 0), cur)} a month.</span>
    </p>
  </section>

  <section class="card" style="margin-top:16px">
    <h2>How to budget like this household</h2>
    <p>Rent and the metro card are fixed — set those first and never touch them. Groceries get a weekly shop of about ${money(160, cur)}, so the monthly limit is four shops plus a little slack. Dining out is the flex: when it runs hot, the next two weekends cook at home and it comes back under. If a category goes over, move money from another one instead of pretending it did not happen — that is the whole trick.</p>
    <p class="tight"><a href="#/reports">See last month's report →</a></p>
  </section>`;
}

export function bindBudgets(month, rerender) {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) {
        const s = loadState();
        s.budgets[input.dataset.budget] = Math.round(value);
        saveState();
        rerender();
      }
    });
  });
  const reset = document.getElementById('reset-budgets');
  if (reset) {
    reset.addEventListener('click', () => {
      const s = loadState();
      s.budgets = { ...SUGGESTED_BUDGETS };
      saveState();
      rerender();
    });
  }
}
