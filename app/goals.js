// Goals: savings targets with a progress ring, an add-funds box, and a form
// to start a new goal. Reaching 100% marks the goal done.

import { loadState, saveState, addGoal, addToGoal, deleteGoal } from './store.js';
import { money, pct, escapeHtml } from './format.js';
import { ring } from './charts.js';
import { emptyState } from './views.js';

export function renderGoals() {
  const s = loadState();
  const cur = s.household.currency;
  const totalSaved = s.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = s.goals.reduce((a, g) => a + g.target, 0);
  const done = s.goals.filter((g) => g.saved >= g.target).length;

  return `
  <div class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p>Something to save toward makes the budget feel worth it. Add money whenever there is a little left over — even $25 moves the ring.</p>
    </div>
    <div><span class="pill ${done === s.goals.length ? 'green' : ''}">${done} of ${s.goals.length} reached</span></div>
  </div>

  <div class="grid stats" style="margin-bottom:16px">
    <div class="card stat"><div class="stat-label">Saved across goals</div><div class="stat-value">${money(totalSaved, cur)}</div><p class="stat-note">toward ${money(totalTarget, cur)} in targets</p></div>
    <div class="card stat"><div class="stat-label">Overall progress</div><div class="stat-value">${pct(totalSaved, totalTarget)}%</div><p class="stat-note">of everything planned</p></div>
    <div class="card stat"><div class="stat-label">Goals reached</div><div class="stat-value">${done} / ${s.goals.length}</div><p class="stat-note">${done ? 'at least one is fully funded' : 'none fully funded yet'}</p></div>
    <div class="card stat left"><div class="stat-label">Next deadline</div><div class="stat-value" style="font-size:24px">${s.goals.length ? escapeHtml(nextDeadline(s.goals)) : '—'}</div><p class="stat-note">the nearest target date</p></div>
  </div>

  <div class="grid two" style="align-items:start">
    <section class="card">
      <h2>Your goals</h2>
      ${s.goals.length ? s.goals.map((g) => {
        const p = pct(Math.min(g.saved, g.target), g.target);
        const reached = g.saved >= g.target;
        return `<div class="goal-card" style="padding:14px 0; border-top:1px solid var(--line)">
          <div class="ring-wrap">
            ${ring(p)}
            <div style="flex:1">
              <div class="goal-top"><h3>${escapeHtml(g.name)}</h3><span class="pill ${reached ? 'green' : 'amber'}">${reached ? 'Reached' : p + '% there'}</span></div>
              <p class="goal-note">${escapeHtml(g.note)}</p>
              <p class="tight"><span class="goal-amt">${money(g.saved, cur)}</span> <span class="muted">of ${money(g.target, cur)}</span> · due ${escapeHtml(g.deadline)}</p>
            </div>
          </div>
          <form class="inline-form" data-addfunds="${g.id}">
            <div class="field"><label for="add-${g.id}">Add money (${cur})</label>
            <input id="add-${g.id}" name="amount" type="number" min="1" step="0.01" required placeholder="25.00"></div>
            <button class="btn small amber" type="submit">Add to goal</button>
            <button class="btn small danger" type="button" data-delgoal="${g.id}">Delete goal</button>
          </form>
          ${reached ? '<p class="notice tight">Fully funded — time to enjoy it, or roll the money into the next goal.</p>' : ''}
        </div>`;
      }).join('') : emptyState('No goals yet. Start one on the right.')}
    </section>

    <section class="card">
      <h2>Start a new goal</h2>
      <form id="goal-form">
        <div class="field">
          <label for="g-name">What are you saving for?</label>
          <input id="g-name" name="name" type="text" required maxlength="60" placeholder="e.g. New washing machine">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="g-target">Target amount (${cur})</label>
            <input id="g-target" name="target" type="number" min="1" step="0.01" required placeholder="1000.00">
          </div>
          <div class="field">
            <label for="g-deadline">Target date</label>
            <input id="g-deadline" name="deadline" type="date" required value="2027-06-30">
          </div>
        </div>
        <div class="field">
          <label for="g-note">Why this one? (optional)</label>
          <input id="g-note" name="note" type="text" maxlength="120" placeholder="e.g. The old one leaks every wash">
        </div>
        <button class="btn" type="submit">Create goal</button>
      </form>
      <h2 style="margin-top:22px">A simple rule that works</h2>
      <p>On payday, move the goal money first — before the fun spending. This household puts ${money(300, cur)} a month into the emergency fund and whatever is left at month's end into the holiday jar. Small, automatic, every month: that is how the emergency fund reached ${money(4250, cur)}.</p>
      <p class="tight"><a href="#/reports">Check how much is left to save →</a></p>
    </section>
  </div>`;
}

function nextDeadline(goals) {
  const open = goals.filter((g) => g.saved < g.target).sort((a, b) => (a.deadline < b.deadline ? -1 : 1));
  return open.length ? open[0].deadline : goals[0].deadline;
}

export function bindGoals(rerender) {
  const form = document.getElementById('goal-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name')).trim();
      const target = Number(data.get('target'));
      const deadline = String(data.get('deadline'));
      const note = String(data.get('note')).trim();
      if (!name || !(target > 0) || !deadline) return;
      addGoal({ name, target, deadline, note: note || 'A new goal — add a note to say why it matters.' });
      rerender();
    });
  }
  document.querySelectorAll('[data-addfunds]').forEach((f) => {
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = Number(new FormData(f).get('amount'));
      if (amount > 0) {
        addToGoal(f.dataset.addfunds, amount);
        rerender();
      }
    });
  });
  document.querySelectorAll('[data-delgoal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = loadState().goals.find((x) => x.id === btn.dataset.delgoal);
      if (g && window.confirm(`Delete the goal “${g.name}” (${money(g.saved, loadState().household.currency)} saved)?`)) {
        deleteGoal(btn.dataset.delgoal);
        rerender();
      }
    });
  });
}
