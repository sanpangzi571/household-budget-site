// Transactions: the full ledger — add, edit, delete, filter by category and
// type, search by note, and see the month's totals change as you work.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { loadState, addTransaction, updateTransaction, deleteTransaction, transactionsForMonth, monthTotals } from './store.js';
import { money, monthLabel, todayIso, escapeHtml } from './format.js';
import { txnRow, txnAmountText, categoryName, emptyState } from './views.js';

let filterCat = 'all';
let filterType = 'all';
let filterText = '';
let editingId = null;

export function renderTransactions(month) {
  const s = loadState();
  const cur = s.household.currency;
  const totals = monthTotals(month);
  let rows = transactionsForMonth(month);
  if (filterCat !== 'all') rows = rows.filter((t) => t.category === filterCat);
  if (filterType !== 'all') rows = rows.filter((t) => t.type === filterType);
  if (filterText) {
    const q = filterText.toLowerCase();
    rows = rows.filter((t) => t.note.toLowerCase().includes(q));
  }
  const shownSpent = rows.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const shownIncome = rows.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);

  const form = (editingId
    ? s.transactions.find((t) => t.id === editingId)
    : null);

  return `
  <div class="page-head">
    <div>
      <h1>Transactions — ${monthLabel(month)}</h1>
      <p>Every dollar in and out, with the note that explains it. Add a new one, fix a typo, or delete a duplicate — the dashboard, budgets and reports all update at once.</p>
    </div>
    <div>
      <span class="pill ${totals.left >= 0 ? 'green' : 'red'}">${totals.left >= 0 ? 'Within income' : 'Over income'}</span>
    </div>
  </div>

  <div class="grid stats" style="margin-bottom:16px">
    <div class="card stat income"><div class="stat-label">Income in</div><div class="stat-value">${money(totals.income, cur)}</div><p class="stat-note">Showing ${money(shownIncome, cur)}</p></div>
    <div class="card stat spent"><div class="stat-label">Spent</div><div class="stat-value">${money(totals.spent, cur)}</div><p class="stat-note">Showing ${money(shownSpent, cur)}</p></div>
    <div class="card stat left"><div class="stat-label">Left</div><div class="stat-value">${money(totals.left, cur)}</div><p class="stat-note">${rows.length} lines listed</p></div>
    <div class="card stat"><div class="stat-label">Biggest single spend</div><div class="stat-value">${money(Math.max(0, ...rows.filter((t) => t.type === 'expense').map((t) => t.amount)), cur)}</div><p class="stat-note">in the filtered list</p></div>
  </div>

  <div class="grid two" style="align-items:start">
    <section class="card">
      <h2>${editingId ? 'Edit transaction' : 'Add a transaction'}</h2>
      <form id="txn-form">
        <div class="form-row">
          <div class="field">
            <label for="f-date">Date</label>
            <input id="f-date" name="date" type="date" required value="${form ? form.date : todayIso()}">
          </div>
          <div class="field">
            <label for="f-amount">Amount (${cur})</label>
            <input id="f-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" value="${form ? form.amount : ''}">
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="f-type">Type</label>
            <select id="f-type" name="type">
              <option value="expense" ${form && form.type === 'expense' ? 'selected' : ''}>Expense</option>
              <option value="income" ${form && form.type === 'income' ? 'selected' : ''}>Income</option>
            </select>
          </div>
          <div class="field">
            <label for="f-category">Category</label>
            <select id="f-category" name="category"></select>
          </div>
        </div>
        <div class="field">
          <label for="f-note">What was it?</label>
          <input id="f-note" name="note" type="text" required maxlength="80" placeholder="e.g. Weekly shop — Green Market" value="${form ? escapeHtml(form.note) : ''}">
        </div>
        <button class="btn" type="submit">${editingId ? 'Save changes' : 'Add transaction'}</button>
        ${editingId ? '<button class="btn ghost" type="button" id="cancel-edit">Cancel</button>' : ''}
      </form>
      <p class="small muted" style="margin-top:12px">Saved straight into this browser (localStorage). Nothing is sent anywhere.</p>
    </section>

    <section class="card">
      <h2>Filter the ledger</h2>
      <div class="toolbar">
        <div class="field">
          <label for="flt-cat">Category</label>
          <select id="flt-cat">
            <option value="all">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            ${INCOME_CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="flt-type">Type</label>
          <select id="flt-type">
            <option value="all" ${filterType === 'all' ? 'selected' : ''}>Both</option>
            <option value="expense" ${filterType === 'expense' ? 'selected' : ''}>Expenses</option>
            <option value="income" ${filterType === 'income' ? 'selected' : ''}>Income</option>
          </select>
        </div>
        <div class="field">
          <label for="flt-text">Search notes</label>
          <input id="flt-text" type="search" placeholder="e.g. market" value="${escapeHtml(filterText)}">
        </div>
      </div>
      ${rows.length ? rows.map((t) => txnRow(t, cur, true)).join('') : emptyState('Nothing matches these filters. Loosen one and try again.')}
    </section>
  </div>`;
}

function fillCategoryOptions(form) {
  const typeSel = form.querySelector('#f-type');
  const catSel = form.querySelector('#f-category');
  const editing = editingId ? loadState().transactions.find((t) => t.id === editingId) : null;
  const fill = () => {
    const list = typeSel.value === 'income' ? INCOME_CATEGORIES : CATEGORIES;
    catSel.innerHTML = list.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
    if (editing && list.some((c) => c.id === editing.category)) catSel.value = editing.category;
  };
  fill();
  typeSel.addEventListener('change', fill);
}

export function bindTransactions(month, rerender) {
  const form = document.getElementById('txn-form');
  if (!form) return;
  fillCategoryOptions(form);
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const tx = {
      date: String(data.get('date')),
      type: String(data.get('type')),
      category: String(data.get('category')),
      note: String(data.get('note')).trim(),
      amount: Number(data.get('amount')),
    };
    if (!tx.note || !(tx.amount > 0)) return;
    if (editingId) {
      updateTransaction(editingId, tx);
      editingId = null;
    } else {
      addTransaction(tx);
    }
    rerender();
  });
  const cancel = document.getElementById('cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; rerender(); });
  document.getElementById('flt-cat').addEventListener('change', (ev) => { filterCat = ev.target.value; rerender(); });
  document.getElementById('flt-type').addEventListener('change', (ev) => { filterType = ev.target.value; rerender(); });
  document.getElementById('flt-text').addEventListener('input', (ev) => { filterText = ev.target.value; rerender(); });
  document.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => { editingId = btn.dataset.edit; rerender(); });
  });
  document.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = loadState().transactions.find((t) => t.id === btn.dataset.del);
      if (row && window.confirm(`Delete “${row.note}” (${txnAmountText(row, loadState().household.currency)})?`)) {
        deleteTransaction(btn.dataset.del);
        if (editingId === btn.dataset.del) editingId = null;
        rerender();
      }
    });
  });
}

export function resetTransactionView() {
  filterCat = 'all';
  filterType = 'all';
  filterText = '';
  editingId = null;
}
