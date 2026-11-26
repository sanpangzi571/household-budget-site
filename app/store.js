// The store: one JSON document in localStorage, plus the queries every view
// needs (month totals, category totals, goal totals). No network, no server.

import { seedState } from './data.js';
import { monthKey } from './format.js';

const KEY = 'nestegg-budget-v1';

let state = null;

export function loadState() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) {
        state = parsed;
        return state;
      }
    }
  } catch {
    // A damaged save falls back to the seed data below.
  }
  state = seedState();
  saveState();
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page keeps working for this visit.
  }
}

export function resetToSeed() {
  state = seedState();
  saveState();
  return state;
}

export function clearAll() {
  state = {
    version: 1,
    household: { name: 'Our Household', members: [], currency: 'USD', payday: 1 },
    budgets: {},
    transactions: [],
    goals: [],
  };
  saveState();
  return state;
}

function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function addTransaction(tx) {
  const row = { id: nextId('tx'), ...tx, amount: Math.round(tx.amount * 100) / 100 };
  state.transactions.unshift(row);
  saveState();
  return row;
}

export function updateTransaction(id, patch) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return null;
  Object.assign(row, patch, { amount: Math.round(patch.amount * 100) / 100 });
  saveState();
  return row;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function transactionsForMonth(key) {
  return state.transactions
    .filter((t) => monthKey(t.date) === key)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthTotals(key) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income: round2(income), spent: round2(spent), left: round2(income - spent) };
}

export function categoryTotals(key) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense' || monthKey(t.date) !== key) continue;
    totals[t.category] = round2((totals[t.category] || 0) + t.amount);
  }
  return totals;
}

export function budgetStatus(key) {
  const spent = categoryTotals(key);
  return Object.keys(state.budgets).map((cat) => {
    const limit = state.budgets[cat];
    const used = spent[cat] || 0;
    return { category: cat, limit, used, remaining: round2(limit - used) };
  });
}

export function addGoal(goal) {
  const row = { id: nextId('goal'), saved: 0, ...goal };
  state.goals.push(row);
  saveState();
  return row;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return null;
  goal.saved = round2(Math.max(0, goal.saved + amount));
  saveState();
  return goal;
}

export function deleteGoal(id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  saveState();
}

export function totalBudgeted() {
  return round2(Object.values(state.budgets).reduce((a, b) => a + b, 0));
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function monthsWithData() {
  const keys = new Set(state.transactions.map((t) => monthKey(t.date)));
  return [...keys].sort();
}
