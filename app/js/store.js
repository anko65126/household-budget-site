// The household's data: one state object (entries, budgets, goals), kept in
// memory and mirrored to localStorage when the browser allows it. First visit
// — or a cleared store — starts from the sample household in sample-data.js.
// Every change goes through the functions here, so the views never mutate
// state behind each other's backs.

import { seedState } from './sample-data.js';

const STORAGE_KEY = 'kakeibo-ledger-v1';

function storageAvailable() {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
}

function load() {
  if (storageAvailable()) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.entries) && parsed.budgets && Array.isArray(parsed.goals)) {
          return parsed;
        }
      }
    } catch {
      // A corrupt store falls through to the sample data.
    }
  }
  return seedState();
}

let state = load();
const listeners = new Set();

function persist() {
  if (storageAvailable()) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode or a full store: the app keeps working in memory.
    }
  }
  for (const fn of listeners) fn(state);
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function addEntry({ date, type, category, amount, note }) {
  const entry = { id: `e${state.nextId}`, date, type, category, amount, note: note || '' };
  state = { ...state, entries: [...state.entries, entry], nextId: state.nextId + 1 };
  persist();
  return entry;
}

export function updateEntry(id, patch) {
  state = {
    ...state,
    entries: state.entries.map((e) => (e.id === id ? { ...e, ...patch, id: e.id } : e)),
  };
  persist();
}

export function deleteEntry(id) {
  state = { ...state, entries: state.entries.filter((e) => e.id !== id) };
  persist();
}

export function setBudget(category, amount) {
  state = { ...state, budgets: { ...state.budgets, [category]: Math.max(0, Math.round(amount) || 0) } };
  persist();
}

export function addToGoal(id, amount) {
  state = {
    ...state,
    goals: state.goals.map((g) =>
      g.id === id ? { ...g, saved: Math.max(0, Math.min(g.target, g.saved + Math.round(amount || 0))) } : g,
    ),
  };
  persist();
}

export function addGoal({ name, target, note }) {
  const goal = { id: `goal-${Date.now().toString(36)}`, name, target: Math.max(0, Math.round(target) || 0), saved: 0, note: note || '' };
  state = { ...state, goals: [...state.goals, goal] };
  persist();
  return goal;
}

export function deleteGoal(id) {
  state = { ...state, goals: state.goals.filter((g) => g.id !== id) };
  persist();
}

export function restoreSampleData() {
  state = seedState();
  persist();
}

export function eraseAllData() {
  state = { entries: [], budgets: {}, goals: [], nextId: 1 };
  persist();
}
