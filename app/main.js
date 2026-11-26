// NestEgg boot + router. Hash routes, one view at a time; the month switcher
// in the top bar moves every page together.
//
//   #/                dashboard
//   #/transactions    the ledger
//   #/budgets         monthly limits
//   #/goals           savings goals
//   #/reports         the monthly report
//   #/settings        household + data
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { loadState, monthsWithData } from './store.js';
import { currentMonthKey, monthLabel, shiftMonth } from './format.js';
import { renderDashboard } from './dashboard.js';
import { renderTransactions, bindTransactions, resetTransactionView } from './transactions.js';
import { renderBudgets, bindBudgets } from './budgets.js';
import { renderGoals, bindGoals } from './goals.js';
import { renderReports, bindReports } from './reports.js';
import { renderSettings, bindSettings } from './settings.js';

const view = document.getElementById('view');
const monthLabelEl = document.getElementById('month-label');
const prevBtn = document.getElementById('month-prev');
const nextBtn = document.getElementById('month-next');

let month = currentMonthKey();
let lastRoute = '';

function route() {
  const hash = location.hash || '#/';
  const name = hash.replace(/^#\//, '').split('/')[0] || 'dashboard';
  return ['dashboard', 'transactions', 'budgets', 'goals', 'reports', 'settings'].includes(name) ? name : 'dashboard';
}

function clampMonth() {
  const known = monthsWithData();
  if (known.length && (month < known[0] || month > known[known.length - 1])) {
    month = known[known.length - 1];
  }
}

function render() {
  window.__shotReady = false;
  const s = loadState();
  clampMonth();
  const name = route();
  if (name !== lastRoute) {
    if (name === 'transactions') resetTransactionView();
    lastRoute = name;
  }
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
  });
  monthLabelEl.textContent = monthLabel(month);
  prevBtn.disabled = false;
  nextBtn.disabled = month >= currentMonthKey();

  let html = '';
  if (name === 'transactions') html = renderTransactions(month);
  else if (name === 'budgets') html = renderBudgets(month);
  else if (name === 'goals') html = renderGoals();
  else if (name === 'reports') html = renderReports(month);
  else if (name === 'settings') html = renderSettings();
  else html = renderDashboard(month);

  view.innerHTML = html;
  document.title = `${{
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    budgets: 'Budgets',
    goals: 'Savings goals',
    reports: 'Report',
    settings: 'Settings',
  }[name]} — NestEgg · ${s.household.name}`;

  const rerender = () => render();
  if (name === 'transactions') bindTransactions(month, rerender);
  else if (name === 'budgets') bindBudgets(month, rerender);
  else if (name === 'goals') bindGoals(rerender);
  else if (name === 'reports') bindReports(month);
  else if (name === 'settings') bindSettings(rerender);

  window.scrollTo(0, 0);
  window.__shotReady = true;
}

prevBtn.addEventListener('click', () => { month = shiftMonth(month, -1); render(); });
nextBtn.addEventListener('click', () => { month = shiftMonth(month, 1); render(); });
window.addEventListener('hashchange', render);

render();
