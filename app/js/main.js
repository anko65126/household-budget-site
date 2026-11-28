// The router: reads the hash, picks the month, and loads the view module for
// the route. Views are imported lazily, so the first load carries only the
// shell, the data and the dashboard; the other pages arrive when visited.
//
//   #/dashboard?m=2026-11   the month at a glance (default route)
//   #/ledger?m=2026-11      entries, add / edit / delete, data tools
//   #/budgets?m=2026-11     category budgets against actual spending
//   #/goals                 savings goals and their pace
//   #/reports?m=2026-11     trend, category detail, largest expenses
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { monthKeysWithData } from './model.js';
import { getState, subscribe } from './store.js';

const viewRoot = document.getElementById('view');
const navLinks = [...document.querySelectorAll('.nav a')];

const ROUTES = {
  dashboard: () => import('./views/dashboard.js'),
  ledger: () => import('./views/ledger.js'),
  budgets: () => import('./views/budgets.js'),
  goals: () => import('./views/goals.js'),
  reports: () => import('./views/reports.js'),
};

const TITLES = {
  dashboard: 'Dashboard',
  ledger: 'Ledger',
  budgets: 'Budgets',
  goals: 'Savings goals',
  reports: 'Reports',
};

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query] = raw.split('?');
  const route = ROUTES[path] ? path : 'dashboard';
  const params = new URLSearchParams(query || '');
  return { route, monthParam: params.get('m') };
}

function currentMonth(param) {
  const keys = monthKeysWithData(getState().entries);
  if (param && /^\d{4}-\d{2}$/.test(param)) return param;
  return keys.length ? keys[keys.length - 1] : '2026-11';
}

async function render() {
  window.__shotReady = false;
  const { route, monthParam } = parseHash();
  const month = currentMonth(monthParam);
  for (const link of navLinks) {
    link.classList.toggle('active', link.dataset.route === route);
    const base = link.getAttribute('href').split('?')[0];
    link.setAttribute('href', route === 'goals' || link.dataset.route === 'goals' ? base : `${base}?m=${month}`);
  }
  document.title = `${TITLES[route]} · Kakeibo Ledger`;
  const module = await ROUTES[route]();
  module.render(viewRoot, { state: getState(), month, rerender: render });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
subscribe(() => {
  // Data changed under the current view (another tab, a restore): repaint.
  if (window.__shotReady) render();
});
render();
