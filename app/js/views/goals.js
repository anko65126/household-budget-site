// Savings goals: what the household is putting money aside for, how far along
// each goal is, and when it lands if the household keeps saving at its recent
// average pace (the mean monthly balance across the months in the ledger).
// Contributions are added here; the pace itself comes from the ledger.

import { progressBar } from '../charts.js';
import { esc } from '../html.js';
import { averageMonthlyBalance, goalProgress } from '../model.js';
import { formatYen, parseAmount } from '../money.js';
import { addGoal, addToGoal, deleteGoal } from '../store.js';

export function render(root, { state, rerender }) {
  const goals = goalProgress(state);
  const pace = averageMonthlyBalance(state.entries);
  const totalSaved = goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0);

  const cards = goals
    .map((g) => {
      const paceLine = g.remaining === 0
        ? '<span class="done-text">Fully funded — well done.</span>'
        : g.monthsAtPace
          ? `At your recent pace of ${formatYen(pace)} a month, this lands in about <strong>${g.monthsAtPace} month${g.monthsAtPace === 1 ? '' : 's'}</strong>.`
          : 'Add a few months of ledger entries and this page can project a finish date.';
      return `<article class="panel goal-card">
        <div class="goal-head"><h3>${esc(g.name)}</h3><button type="button" class="mini danger goal-delete" data-id="${g.id}">Remove</button></div>
        <p class="goal-note">${esc(g.note)}</p>
        <p class="goal-figures"><strong>${formatYen(g.saved)}</strong> saved of ${formatYen(g.target)} · ${formatYen(g.remaining)} to go</p>
        ${progressBar(g.ratio, '#2e7d6b', { height: 14 })}
        <p class="goal-pace">${paceLine}</p>
        <form class="goal-form" data-id="${g.id}">
          <label>Add ¥ <input type="text" inputmode="numeric" placeholder="5,000" aria-label="Contribution to ${esc(g.name)}"></label>
          <button type="submit" class="mini primary-mini">Add contribution</button>
        </form>
      </article>`;
    })
    .join('');

  root.innerHTML = `
    <div class="page-head"><h2>Savings goals</h2></div>
    <section class="cards three">
      <article class="card"><h3>Saved so far</h3><p class="figure income">${formatYen(totalSaved)}</p><p class="card-note">Across ${goals.length} goal${goals.length === 1 ? '' : 's'}</p></article>
      <article class="card"><h3>Target total</h3><p class="figure">${formatYen(totalTarget)}</p><p class="card-note">${formatYen(Math.max(0, totalTarget - totalSaved))} still to find</p></article>
      <article class="card"><h3>Recent saving pace</h3><p class="figure">${formatYen(pace)}<span class="figure-unit">/month</span></p><p class="card-note">Average monthly balance in the ledger</p></article>
    </section>
    <div class="goal-grid">${cards || '<section class="panel"><p class="muted">No goals yet. Add the first one below — a trip, a repair, a cushion.</p></section>'}</div>
    <section class="panel">
      <h3>New goal</h3>
      <form id="goal-new" class="entry-form">
        <label class="grow">Name <input type="text" name="name" required placeholder="e.g. Spring trip to Kyoto"></label>
        <label>Target (¥) <input type="text" name="target" inputmode="numeric" required placeholder="120,000"></label>
        <label class="grow">Note <input type="text" name="note" placeholder="Why, and by when?"></label>
        <button type="submit" class="primary">Add goal</button>
      </form>
    </section>`;

  root.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseAmount(form.querySelector('input').value);
      if (amount > 0) addToGoal(form.dataset.id, amount);
      rerender();
    });
  });
  root.querySelectorAll('.goal-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteGoal(btn.dataset.id);
      rerender();
    });
  });
  root.querySelector('#goal-new').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const name = String(data.get('name') || '').trim();
    const target = parseAmount(data.get('target'));
    if (!name || target <= 0) return;
    addGoal({ name, target, note: String(data.get('note') || '') });
    rerender();
  });
}
