// Small HTML helpers shared by the views: escaping, and the month switcher
// that sits at the top of every month-scoped page.

import { monthLabel, shiftMonth } from './money.js';

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function monthNav(route, monthKey) {
  const prev = shiftMonth(monthKey, -1);
  const next = shiftMonth(monthKey, 1);
  return `<div class="month-nav">
    <a class="month-arrow" href="#/${route}?m=${prev}" aria-label="Previous month">‹</a>
    <span class="month-name">${monthLabel(monthKey)}</span>
    <a class="month-arrow" href="#/${route}?m=${next}" aria-label="Next month">›</a>
  </div>`;
}
