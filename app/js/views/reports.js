// Reports: the shape of the household's money over time — the monthly trend,
// a category table for the chosen month with per-day averages, the fixed /
// flexible split, and the month's largest single expenses.

import { donutSVG, trendSVG } from '../charts.js';
import { esc, monthNav } from '../html.js';
import {
  categoryTotals,
  dailyAverage,
  fixedVariableSplit,
  monthKeysWithData,
  monthlySeries,
  summarizeMonth,
  topExpenses,
} from '../model.js';
import { daysInMonth, formatYen, monthLabel, percent } from '../money.js';
import { categoryById } from '../sample-data.js';

export function render(root, { state, month }) {
  const keys = monthKeysWithData(state.entries);
  const series = monthlySeries(state.entries, keys).map((s) => ({
    label: monthLabel(s.monthKey).split(' ')[0].slice(0, 3),
    income: s.income,
    expenses: s.expenses,
    balance: s.balance,
  }));
  const summary = summarizeMonth(state.entries, month);
  const cats = categoryTotals(state.entries, month);
  const split = fixedVariableSplit(state.entries, month);
  const tops = topExpenses(state.entries, month, 5);

  const catRows = cats
    .map((c) => {
      const perDay = Math.round(c.total / daysInMonth(month));
      return `<tr>
        <td><span class="dot" style="background:${c.category.color}"></span>${esc(c.category.name)}</td>
        <td class="num">${formatYen(c.total)}</td>
        <td class="num">${percent(c.total, summary.expenses)}%</td>
        <td class="num">${formatYen(perDay)}</td>
        <td>${c.category.kind}</td>
      </tr>`;
    })
    .join('');

  const splitDonut = donutSVG(
    [
      { label: 'Fixed', value: split.fixed, color: '#8a6d3b' },
      { label: 'Variable', value: split.variable, color: '#c73e2e' },
    ],
    { size: 180, thickness: 28, centerLabel: 'spent', centerValue: formatYen(split.total) },
  );

  const topRows = tops
    .map(
      (e, i) => `<li><span class="top-rank">${i + 1}</span><span class="top-note">${esc(e.note)} <em>· ${esc(categoryById(e.category).name)}, ${esc(e.date.slice(5))}</em></span><span class="top-amount">${formatYen(e.amount)}</span></li>`,
    )
    .join('');

  root.innerHTML = `
    <div class="page-head">
      <h2>Reports</h2>
      ${monthNav('reports', month)}
    </div>
    <section class="panel">
      <h3>Month by month</h3>
      <div class="trend-wrap">${trendSVG(series)}</div>
      <p class="legend-inline"><span class="dot" style="background:#2e7d6b"></span>Income <span class="dot" style="background:#c73e2e"></span>Expenses · the figure above each month is its balance</p>
    </section>
    <div class="grid-two">
      <section class="panel">
        <h3>Fixed vs flexible — ${esc(monthLabel(month))}</h3>
        <div class="donut-wrap small">${splitDonut}
          <ul class="legend">
            <li><span class="dot" style="background:#8a6d3b"></span><span class="legend-name">Fixed costs</span><span class="legend-value">${formatYen(split.fixed)} · ${percent(split.fixed, split.total)}%</span></li>
            <li><span class="dot" style="background:#c73e2e"></span><span class="legend-name">Flexible spending</span><span class="legend-value">${formatYen(split.variable)} · ${percent(split.variable, split.total)}%</span></li>
          </ul>
        </div>
        <p class="muted">Fixed costs arrive whatever the month brings. Flexible spending is the part a budget can actually change — this household averages ${formatYen(dailyAverage(state.entries, month))} of spending a day.</p>
      </section>
      <section class="panel">
        <h3>Largest expenses — ${esc(monthLabel(month))}</h3>
        <ol class="top-list">${topRows || '<li class="muted">No expenses this month.</li>'}</ol>
      </section>
    </div>
    <section class="panel">
      <h3>Category detail — ${esc(monthLabel(month))}</h3>
      <div class="table-wrap">
        <table class="ledger-table">
          <thead><tr><th>Category</th><th class="num">Total</th><th class="num">Share</th><th class="num">Per day</th><th>Kind</th></tr></thead>
          <tbody>${catRows || '<tr><td colspan="5" class="muted">No expenses this month.</td></tr>'}</tbody>
        </table>
      </div>
    </section>`;
}
