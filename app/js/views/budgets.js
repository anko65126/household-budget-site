// Budgets: a monthly limit per category, set against what the ledger says was
// actually spent. Fixed costs (rent, insurance…) are shown as committed money;
// variable categories are where a budget bites. Limits are editable inline.

import { progressBar } from '../charts.js';
import { esc, monthNav } from '../html.js';
import { budgetProgress, fixedVariableSplit } from '../model.js';
import { formatYen, parseAmount, percent } from '../money.js';
import { setBudget } from '../store.js';

function row(b, rerender) {
  const status = b.budget === 0
    ? '<span class="muted">No budget set</span>'
    : b.ratio > 1
      ? `<span class="over-text">${formatYen(-b.remaining)} over budget</span>`
      : `<span>${formatYen(b.remaining)} left</span>`;
  return `<li class="budget-row">
    <div class="budget-main">
      <span class="budget-name"><span class="dot" style="background:${b.category.color}"></span>${esc(b.category.name)} <em class="kind-tag">${b.category.kind}</em></span>
      <span class="budget-figures">${formatYen(b.used)} <span class="muted">of</span> ${formatYen(b.budget)}</span>
      ${progressBar(b.ratio, b.category.color)}
      <span class="budget-status">${status}</span>
    </div>
    <form class="budget-form" data-category="${b.category.id}">
      <label>¥ <input type="text" inputmode="numeric" value="${b.budget || ''}" placeholder="Set a limit" aria-label="Budget for ${esc(b.category.name)}"></label>
      <button type="submit" class="mini">Save</button>
    </form>
  </li>`;
}

export function render(root, { state, month, rerender }) {
  const progress = budgetProgress(state, month);
  const split = fixedVariableSplit(state.entries, month);
  const totalBudget = progress.reduce((sum, b) => sum + b.budget, 0);

  root.innerHTML = `
    <div class="page-head">
      <h2>Budgets</h2>
      ${monthNav('budgets', month)}
    </div>
    <section class="cards three">
      <article class="card"><h3>Committed (fixed)</h3><p class="figure">${formatYen(split.fixed)}</p><p class="card-note">Rent, utilities, insurance — the same every month</p></article>
      <article class="card"><h3>Flexible (variable)</h3><p class="figure">${formatYen(split.variable)}</p><p class="card-note">${percent(split.variable, split.total)}% of spending is yours to steer</p></article>
      <article class="card"><h3>Total budget</h3><p class="figure">${formatYen(totalBudget)}</p><p class="card-note">Against ${formatYen(split.total)} spent so far</p></article>
    </section>
    <section class="panel">
      <h3>Category budgets — ${esc(month)}</h3>
      <ul class="budget-list">${progress.map((b) => row(b)).join('')}</ul>
      <p class="muted">A budget only guides: the ledger records what really happened, and this page compares the two. Raise a limit you always break, lower one you never reach.</p>
    </section>`;

  root.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseAmount(form.querySelector('input').value);
      setBudget(form.dataset.category, amount);
      rerender();
    });
  });
}
