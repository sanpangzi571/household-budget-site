// Settings: the household itself — its name, its people, the currency, the
// payday — plus the data tools: reload the example month or wipe everything.

import { loadState, saveState, resetToSeed, clearAll } from './store.js';
import { money, escapeHtml } from './format.js';

export function renderSettings() {
  const s = loadState();
  const cur = s.household.currency;
  const txCount = s.transactions.length;
  const goalCount = s.goals.length;

  return `
  <div class="page-head">
    <div>
      <h1>Settings</h1>
      <p>Make NestEgg yours. The household name shows on the dashboard, the members list is just for the record, and the currency changes every amount on the site.</p>
    </div>
  </div>

  <div class="grid two" style="align-items:start">
    <section class="card">
      <h2>Household</h2>
      <form id="household-form">
        <div class="field">
          <label for="h-name">Household name</label>
          <input id="h-name" name="name" type="text" required maxlength="60" value="${escapeHtml(s.household.name)}">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="h-currency">Currency</label>
            <select id="h-currency" name="currency">
              <option value="USD" ${cur === 'USD' ? 'selected' : ''}>US dollar ($)</option>
              <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>Euro (€)</option>
              <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>British pound (£)</option>
            </select>
          </div>
          <div class="field">
            <label for="h-payday">Payday (day of month)</label>
            <input id="h-payday" name="payday" type="number" min="1" max="28" value="${s.household.payday}">
          </div>
        </div>
        <button class="btn" type="submit">Save household</button>
      </form>

      <h2 style="margin-top:24px">Members (${s.household.members.length})</h2>
      ${s.household.members.length ? s.household.members.map((m, i) => `<div class="member-row">
        <span><b>${escapeHtml(m.name)}</b><br><span class="small muted">${escapeHtml(m.role)}</span></span>
        <button type="button" class="icon-btn" data-del-member="${i}">Remove</button>
      </div>`).join('') : '<p class="muted">No members listed yet.</p>'}
      <form id="member-form" class="inline-form" style="margin-top:12px">
        <div class="field"><label for="m-name">Name</label><input id="m-name" name="name" type="text" required maxlength="50" placeholder="e.g. Alex Rivera"></div>
        <div class="field"><label for="m-role">Role / note</label><input id="m-role" name="role" type="text" maxlength="60" placeholder="e.g. Age 12 · 7th grade"></div>
        <button class="btn small" type="submit">Add member</button>
      </form>
    </section>

    <section class="card">
      <h2>Your data</h2>
      <dl class="kv">
        <dt>Transactions stored</dt><dd>${txCount}</dd>
        <dt>Savings goals</dt><dd>${goalCount}</dd>
        <dt>Budget categories</dt><dd>${Object.keys(s.budgets).length}</dd>
        <dt>Where it lives</dt><dd>This browser only</dd>
      </dl>
      <p class="small muted">NestEgg stores everything in this browser's local storage. There is no account, no server and no sync — open the site on another device and it starts fresh there.</p>
      <p>
        <button class="btn ghost small" type="button" id="reload-seed">Reload the example household</button>
      </p>
      <p class="small muted">Puts the Rivera example data back — the six months of transactions, the budgets and the four goals — replacing whatever is stored now.</p>
      <p>
        <button class="btn danger small" type="button" id="wipe-all">Erase everything</button>
      </p>
      <p class="small muted">Deletes every transaction, budget and goal, and starts with an empty household. This cannot be undone.</p>

      <h2 style="margin-top:24px">About NestEgg</h2>
      <p>NestEgg is a household budget planner that runs entirely from its own files. It was built as an original entry for a make.fun competition: track income and spending, set category budgets, save toward goals, and read a monthly report — all offline, all on your device.</p>
      <p class="tight">Money shown on this site is example data for the fictional Rivera household (${money(6600, cur)} a month in salaries), so you can see every chart and page working right away. Replace it with your own figures on the Transactions page.</p>
    </section>
  </div>`;
}

export function bindSettings(rerender) {
  const hf = document.getElementById('household-form');
  if (hf) {
    hf.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(hf);
      const s = loadState();
      s.household.name = String(data.get('name')).trim() || 'Our Household';
      s.household.currency = String(data.get('currency'));
      const payday = Number(data.get('payday'));
      s.household.payday = Number.isFinite(payday) && payday >= 1 && payday <= 28 ? payday : 1;
      saveState();
      rerender();
    });
  }
  const mf = document.getElementById('member-form');
  if (mf) {
    mf.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(mf);
      const name = String(data.get('name')).trim();
      const role = String(data.get('role')).trim();
      if (!name) return;
      const s = loadState();
      s.household.members.push({ name, role: role || 'Member' });
      saveState();
      rerender();
    });
  }
  document.querySelectorAll('[data-del-member]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = loadState();
      const m = s.household.members[Number(btn.dataset.delMember)];
      if (m && window.confirm(`Remove ${m.name} from the household?`)) {
        s.household.members.splice(Number(btn.dataset.delMember), 1);
        saveState();
        rerender();
      }
    });
  });
  const reload = document.getElementById('reload-seed');
  if (reload) {
    reload.addEventListener('click', () => {
      if (window.confirm('Replace everything with the example Rivera household data?')) {
        resetToSeed();
        rerender();
      }
    });
  }
  const wipe = document.getElementById('wipe-all');
  if (wipe) {
    wipe.addEventListener('click', () => {
      if (window.confirm('Erase every transaction, budget and goal? This cannot be undone.')) {
        clearAll();
        rerender();
      }
    });
  }
}
