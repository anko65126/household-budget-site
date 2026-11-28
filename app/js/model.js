// Every number the site shows, computed from the raw entries. Pure functions
// over the state: given the same entries they always return the same figures,
// which is what keeps the dashboard, the ledger and the reports in agreement.

import { EXPENSE_CATEGORIES, categoryById } from './sample-data.js';
import { daysInMonth, monthKeyOf, percent, shiftMonth } from './money.js';

export function entriesInMonth(entries, monthKey) {
  return entries
    .filter((e) => monthKeyOf(e.date) === monthKey)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function monthKeysWithData(entries) {
  const keys = [...new Set(entries.map((e) => monthKeyOf(e.date)))].sort();
  return keys;
}

export function summarizeMonth(entries, monthKey) {
  const rows = entriesInMonth(entries, monthKey);
  let income = 0;
  let expenses = 0;
  for (const e of rows) {
    if (e.type === 'income') income += e.amount;
    else expenses += e.amount;
  }
  return {
    monthKey,
    rows,
    income,
    expenses,
    balance: income - expenses,
    savingsRate: income > 0 ? percent(income - expenses, income) : 0,
  };
}

export function categoryTotals(entries, monthKey, type = 'expense') {
  const totals = new Map();
  for (const e of entriesInMonth(entries, monthKey)) {
    if (e.type !== type) continue;
    totals.set(e.category, (totals.get(e.category) || 0) + e.amount);
  }
  return [...totals.entries()]
    .map(([id, total]) => ({ category: categoryById(id), total }))
    .sort((a, b) => b.total - a.total);
}

export function fixedVariableSplit(entries, monthKey) {
  let fixed = 0;
  let variable = 0;
  for (const e of entriesInMonth(entries, monthKey)) {
    if (e.type !== 'expense') continue;
    if (categoryById(e.category).kind === 'fixed') fixed += e.amount;
    else variable += e.amount;
  }
  return { fixed, variable, total: fixed + variable };
}

export function budgetProgress(state, monthKey) {
  const spent = new Map(categoryTotals(state.entries, monthKey).map((r) => [r.category.id, r.total]));
  return EXPENSE_CATEGORIES.map((category) => {
    const budget = state.budgets[category.id] || 0;
    const used = spent.get(category.id) || 0;
    return {
      category,
      budget,
      used,
      remaining: budget - used,
      ratio: budget > 0 ? used / budget : 0,
    };
  }).sort((a, b) => b.ratio - a.ratio);
}

export function monthlySeries(entries, monthKeys) {
  return monthKeys.map((key) => summarizeMonth(entries, key));
}

export function averageMonthlyBalance(entries) {
  const keys = monthKeysWithData(entries);
  if (!keys.length) return 0;
  const total = keys.reduce((sum, key) => sum + summarizeMonth(entries, key).balance, 0);
  return Math.round(total / keys.length);
}

export function goalProgress(state) {
  const pace = averageMonthlyBalance(state.entries);
  return state.goals.map((goal) => {
    const remaining = Math.max(0, goal.target - goal.saved);
    return {
      ...goal,
      remaining,
      ratio: goal.target > 0 ? goal.saved / goal.target : 0,
      monthsAtPace: remaining > 0 && pace > 0 ? Math.ceil(remaining / pace) : null,
    };
  });
}

export function topExpenses(entries, monthKey, count = 5) {
  return entriesInMonth(entries, monthKey)
    .filter((e) => e.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, count);
}

export function dailyAverage(entries, monthKey) {
  const { expenses } = summarizeMonth(entries, monthKey);
  return Math.round(expenses / daysInMonth(monthKey));
}

export function previousMonthKey(entries, monthKey) {
  const keys = monthKeysWithData(entries);
  const earlier = keys.filter((k) => k < monthKey);
  return earlier.length ? earlier[earlier.length - 1] : shiftMonth(monthKey, -1);
}
