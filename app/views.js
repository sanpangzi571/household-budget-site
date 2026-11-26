// Shared bits every page view uses: stat cards, transaction rows, the category
// name lookup, and the "no data" empty state.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { money, dayLabel, escapeHtml } from './format.js';

export function categoryName(id) {
  const found = CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES.find((c) => c.id === id);
  return found ? found.name : id;
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#2e7d4f';
}

export function statCard(cls, label, value, note) {
  return `<div class="card stat ${cls}">
    <div class="stat-label">${escapeHtml(label)}</div>
    <div class="stat-value">${value}</div>
    <p class="stat-note">${note}</p>
  </div>`;
}

export function txnAmountText(t, currency) {
  return (t.type === 'income' ? '+' : '−') + money(Math.abs(t.amount), currency);
}

export function txnRow(t, currency, withActions) {
  const isInc = t.type === 'income';
  const actions = withActions
    ? `<span class="t-actions">
        <button type="button" class="icon-btn" data-edit="${t.id}">Edit</button>
        <button type="button" class="icon-btn" data-del="${t.id}">Delete</button>
      </span>`
    : '';
  return `<div class="txn">
    <span class="t-date">${dayLabel(t.date)}</span>
    <span><span class="t-note">${escapeHtml(t.note)}</span><br>
      <span class="t-cat"><span class="dot" style="background:${categoryColor(t.category)}"></span>${escapeHtml(categoryName(t.category))}</span></span>
    <span class="t-amt ${isInc ? 'inc' : 'exp'}">${txnAmountText(t, currency)}</span>
    ${actions}
  </div>`;
}

export function emptyState(text) {
  return `<div class="empty">${escapeHtml(text)}</div>`;
}
