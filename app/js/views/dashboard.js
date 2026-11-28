// Dashboard: the month at a glance — headline figures, where the money went,
// which budgets need watching, how the goals are doing, and the latest entries.
// Everything is computed from the ledger by model.js; nothing here is stored.

import { donutSVG, progressBar } from '../charts.js';
import { esc, monthNav } from '../html.js';
import { budgetProgress, categoryTotals, goalProgress, previousMonthKey, summarizeMonth, topExpenses } from '../model.js';
import { formatYen, percent } from '../money.js';

export function render(root, { state, month }) {
  const summary = summarizeMonth(state.entries, month);
  const cats = categoryTotals(state.entries, month);
  const budgets = budgetProgress(state, month).filter((b) => b.budget > 0);
  const watching = budgets.filter((b) => b.ratio >= 0.8).slice(0, 4);
  const goals = goalProgress(state).slice(0, 3);
  const recent = [...summary.rows].reverse().slice(0, 6);

  const donut = donutSVG(
    cats.map((c) => ({ label: c.category.name, value: c.total, color: c.category.color })),
    { centerLabel: 'spent', centerValue: formatYen(summary.expenses) },
  );
  const legend = cats
    .slice(0, 8)
    .map(
      (c) => `<li><span class="dot" style="background:${c.category.color}"></span><span class="legend-name">${esc(c.category.name)}</span><span class="legend-value">${formatYen(c.total)} · ${percent(c.total, summary.expenses)}%</span></li>`,
    )
    .join('');

  const watchList = watching.length
    ? watching
        .map(
          (b) => `<li>
            <div class="watch-head"><span>${esc(b.category.name)}</span><span class="${b.ratio > 1 ? 'over-text' : ''}">${formatYen(b.used)} of ${formatYen(b.budget)}</span></div>
            ${progressBar(b.ratio, b.category.color)}
          </li>`,
        )
        .join('')
    : '<li class="muted">No category is near its budget this month.</li>';

  const goalList = goals
    .map(
      (g) => `<li>
        <div class="watch-head"><a href="#/goals">${esc(g.name)}</a><span>${formatYen(g.saved)} of ${formatYen(g.target)}</span></div>
        ${progressBar(g.ratio, '#2e7d6b')}
      </li>`,
    )
    .join('');

  const recentRows = recent
    .map(
      (e) => `<li><span class="recent-date">${esc(e.date.slice(5))}</span><span class="recent-note">${esc(e.note || e.category)}</span><span class="recent-amount ${e.type}">${e.type === 'income' ? '+' : '−'}${formatYen(e.amount)}</span></li>`,
    )
    .join('');

  // Plain-language readings of the month, each one computed from the ledger:
  // the change against last month, the biggest category, the single largest
  // purchase, and whether the savings rate clears the 20% rule of thumb.
  const prev = summarizeMonth(state.entries, previousMonthKey(state.entries, month));
  const insights = [];
  if (prev.expenses > 0) {
    const diff = summary.expenses - prev.expenses;
    const direction = diff === 0 ? 'held steady against' : diff > 0 ? `rose ${formatYen(diff)} against` : `fell ${formatYen(-diff)} against`;
    insights.push(`Spending ${direction} last month (${formatYen(summary.expenses)} vs ${formatYen(prev.expenses)}).`);
  }
  if (cats.length) {
    insights.push(`${cats[0].category.name} is the biggest slice at ${formatYen(cats[0].total)} — ${percent(cats[0].total, summary.expenses)}% of everything spent.`);
  }
  const biggest = topExpenses(state.entries, month, 1)[0];
  if (biggest) {
    insights.push(`The single largest purchase was ${esc(biggest.note)} at ${formatYen(biggest.amount)}.`);
  }
  insights.push(
    summary.savingsRate >= 20
      ? `At ${summary.savingsRate}% saved, the month clears the 20% rule of thumb — the surplus is doing its job.`
      : `At ${summary.savingsRate}% saved, the month sits under the 20% rule of thumb — the budgets page shows where it leaked.`,
  );
  const insightList = insights.map((line) => `<li>${line}</li>`).join('');

  root.innerHTML = `
    <div class="page-head">
      <h2>Dashboard</h2>
      ${monthNav('dashboard', month)}
    </div>
    <section class="cards">
      <article class="card"><h3>Income</h3><p class="figure income">${formatYen(summary.income)}</p><p class="card-note">Everything that came in</p></article>
      <article class="card"><h3>Expenses</h3><p class="figure expense">${formatYen(summary.expenses)}</p><p class="card-note">Everything that went out</p></article>
      <article class="card"><h3>Balance</h3><p class="figure ${summary.balance < 0 ? 'expense' : 'income'}">${summary.balance < 0 ? '−' : '+'}${formatYen(Math.abs(summary.balance))}</p><p class="card-note">Left at the end of the month</p></article>
      <article class="card"><h3>Savings rate</h3><p class="figure">${summary.savingsRate}%</p><p class="card-note">Share of income kept — 20% is a healthy target</p></article>
    </section>
    <div class="grid-two">
      <section class="panel">
        <h3>Where the money went</h3>
        <div class="donut-wrap">${donut}<ul class="legend">${legend}</ul></div>
        <p class="panel-link"><a href="#/reports?m=${month}">See the full breakdown →</a></p>
      </section>
      <section class="panel">
        <h3>Budgets to watch</h3>
        <ul class="watch">${watchList}</ul>
        <p class="panel-link"><a href="#/budgets?m=${month}">All budgets →</a></p>
        <h3 class="panel-subhead">Savings goals</h3>
        <ul class="watch">${goalList}</ul>
        <p class="panel-link"><a href="#/goals">All goals →</a></p>
      </section>
    </div>
    <section class="panel">
      <h3>Reading the month</h3>
      <ul class="insights">${insightList}</ul>
    </section>
    <section class="panel">
      <h3>Latest entries</h3>
      <ul class="recent">${recentRows || '<li class="muted">No entries this month yet.</li>'}</ul>
      <p class="panel-link"><a href="#/ledger?m=${month}">Open the ledger →</a></p>
    </section>`;
}
