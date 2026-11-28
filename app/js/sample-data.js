// The sample household: categories, three months of entries, monthly budgets
// and savings goals for a two-income household in Tokyo. Every figure the site
// shows is computed from these entries, so the totals always agree with the
// ledger. "Load sample data" in the app restores exactly this set.

export const EXPENSE_CATEGORIES = [
  { id: 'rent', name: 'Rent & housing', kind: 'fixed', color: '#8a6d3b' },
  { id: 'utilities', name: 'Utilities', kind: 'fixed', color: '#4a7fb5' },
  { id: 'insurance', name: 'Insurance', kind: 'fixed', color: '#6b8e6f' },
  { id: 'subscriptions', name: 'Subscriptions', kind: 'fixed', color: '#7d6ba8' },
  { id: 'groceries', name: 'Groceries', kind: 'variable', color: '#c73e2e' },
  { id: 'dining', name: 'Dining out', kind: 'variable', color: '#e08a3c' },
  { id: 'transport', name: 'Transport', kind: 'variable', color: '#2e7d6b' },
  { id: 'health', name: 'Health & pharmacy', kind: 'variable', color: '#c25e7e' },
  { id: 'leisure', name: 'Leisure & books', kind: 'variable', color: '#4f9da6' },
  { id: 'shopping', name: 'Shopping & home', kind: 'variable', color: '#b5651d' },
  { id: 'education', name: 'Education', kind: 'variable', color: '#5b7fa6' },
  { id: 'other', name: 'Other spending', kind: 'variable', color: '#888888' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', color: '#2e7d6b' },
  { id: 'side', name: 'Side work', color: '#4f9da6' },
  { id: 'other-in', name: 'Other income', color: '#888888' },
];

export function categoryById(id) {
  return (
    EXPENSE_CATEGORIES.find((c) => c.id === id) ||
    INCOME_CATEGORIES.find((c) => c.id === id) ||
    { id, name: id, kind: 'variable', color: '#888888' }
  );
}

// [date, type, category, amount, note]
const ENTRY_ROWS = [
  // September 2026
  ['2026-09-01', 'expense', 'rent', 92000, 'Rent — September'],
  ['2026-09-01', 'expense', 'subscriptions', 2940, 'Music and cloud storage'],
  ['2026-09-03', 'expense', 'groceries', 6890, 'Supermarket — weekly shop'],
  ['2026-09-05', 'expense', 'transport', 1880, 'Metro and bus fares'],
  ['2026-09-06', 'expense', 'dining', 3600, 'Dinner with friends'],
  ['2026-09-08', 'expense', 'utilities', 8640, 'Electricity — air conditioning'],
  ['2026-09-10', 'expense', 'groceries', 5340, 'Supermarket'],
  ['2026-09-12', 'expense', 'health', 1890, 'Pharmacy'],
  ['2026-09-13', 'expense', 'leisure', 7800, 'Weekend trip to Hakone'],
  ['2026-09-15', 'expense', 'utilities', 3580, 'Water bill'],
  ['2026-09-17', 'expense', 'groceries', 5980, 'Supermarket — weekly shop'],
  ['2026-09-19', 'expense', 'shopping', 9240, 'Work shoes and a bag'],
  ['2026-09-20', 'expense', 'transport', 1310, 'Train fares'],
  ['2026-09-21', 'expense', 'dining', 2950, 'Lunch sets'],
  ['2026-09-22', 'expense', 'education', 12000, 'Course enrolment'],
  ['2026-09-24', 'expense', 'groceries', 4720, 'Market — fish and vegetables'],
  ['2026-09-25', 'income', 'salary', 318400, 'Monthly salary'],
  ['2026-09-26', 'expense', 'insurance', 7400, 'Fire and life insurance'],
  ['2026-09-27', 'expense', 'utilities', 4120, 'Gas bill'],
  ['2026-09-29', 'expense', 'other', 1180, 'Postage and stationery'],
  // October 2026
  ['2026-10-01', 'expense', 'rent', 92000, 'Rent — October'],
  ['2026-10-01', 'expense', 'subscriptions', 2940, 'Music and cloud storage'],
  ['2026-10-03', 'expense', 'groceries', 7120, 'Supermarket — weekly shop'],
  ['2026-10-04', 'expense', 'dining', 4200, 'Family dinner out'],
  ['2026-10-06', 'expense', 'transport', 2100, 'Metro pass top-up'],
  ['2026-10-07', 'expense', 'utilities', 7910, 'Electricity bill'],
  ['2026-10-09', 'expense', 'groceries', 5480, 'Supermarket'],
  ['2026-10-11', 'expense', 'leisure', 5200, 'Museum and cinema'],
  ['2026-10-13', 'expense', 'health', 2140, 'Pharmacy and vitamins'],
  ['2026-10-14', 'expense', 'groceries', 6210, 'Supermarket — weekly shop'],
  ['2026-10-15', 'expense', 'utilities', 3740, 'Water bill'],
  ['2026-10-16', 'expense', 'shopping', 7350, 'Kettle and kitchenware'],
  ['2026-10-18', 'income', 'side', 8000, 'Weekend design work'],
  ['2026-10-19', 'expense', 'transport', 1420, 'Train fares'],
  ['2026-10-20', 'expense', 'dining', 3800, 'Soba lunch with colleagues'],
  ['2026-10-21', 'expense', 'groceries', 4990, 'Market — vegetables'],
  ['2026-10-22', 'expense', 'education', 4500, 'Certification textbooks'],
  ['2026-10-23', 'expense', 'leisure', 2400, 'Paperback books'],
  ['2026-10-25', 'income', 'salary', 318400, 'Monthly salary'],
  ['2026-10-26', 'expense', 'insurance', 7400, 'Fire and life insurance'],
  ['2026-10-27', 'expense', 'utilities', 4680, 'Gas bill'],
  ['2026-10-28', 'expense', 'groceries', 6640, 'Supermarket — weekend shop'],
  ['2026-10-30', 'expense', 'other', 3000, "Colleague's wedding gift"],
  // November 2026
  ['2026-11-01', 'expense', 'rent', 92000, 'Rent — November'],
  ['2026-11-01', 'expense', 'subscriptions', 2940, 'Music and cloud storage'],
  ['2026-11-02', 'expense', 'groceries', 6840, 'Supermarket — weekly shop'],
  ['2026-11-03', 'expense', 'transport', 1980, 'Metro pass top-up'],
  ['2026-11-04', 'expense', 'dining', 3400, 'Ramen with colleagues'],
  ['2026-11-05', 'expense', 'utilities', 8420, 'Electricity bill'],
  ['2026-11-06', 'expense', 'groceries', 5210, 'Supermarket'],
  ['2026-11-07', 'expense', 'shopping', 12800, 'Winter coat'],
  ['2026-11-08', 'expense', 'leisure', 4500, 'Cinema for two'],
  ['2026-11-09', 'expense', 'groceries', 4930, 'Market — vegetables and fish'],
  ['2026-11-10', 'expense', 'health', 3280, 'Pharmacy'],
  ['2026-11-11', 'expense', 'transport', 1240, 'Bus and train fares'],
  ['2026-11-12', 'expense', 'dining', 5600, 'Sushi dinner'],
  ['2026-11-13', 'expense', 'groceries', 6020, 'Supermarket — weekly shop'],
  ['2026-11-14', 'expense', 'education', 9800, 'Online course'],
  ['2026-11-15', 'income', 'side', 12000, 'Weekend design work'],
  ['2026-11-15', 'expense', 'utilities', 3910, 'Water bill'],
  ['2026-11-16', 'expense', 'leisure', 2800, 'Books'],
  ['2026-11-17', 'expense', 'groceries', 5470, 'Supermarket'],
  ['2026-11-18', 'expense', 'shopping', 3980, 'Household supplies'],
  ['2026-11-19', 'expense', 'transport', 1660, 'Train fares'],
  ['2026-11-20', 'expense', 'dining', 2900, 'Lunch sets for two'],
  ['2026-11-21', 'expense', 'groceries', 7150, 'Supermarket — weekend shop'],
  ['2026-11-22', 'expense', 'health', 6500, 'Dental check-up'],
  ['2026-11-23', 'expense', 'leisure', 6000, 'Day trip — tickets and lunch'],
  ['2026-11-24', 'expense', 'groceries', 4680, 'Supermarket'],
  ['2026-11-25', 'income', 'salary', 318400, 'Monthly salary'],
  ['2026-11-26', 'expense', 'insurance', 7400, 'Fire and life insurance'],
  ['2026-11-27', 'expense', 'utilities', 5230, 'Gas bill'],
  ['2026-11-28', 'expense', 'shopping', 8450, 'Shoes'],
  ['2026-11-29', 'expense', 'groceries', 5890, 'Supermarket'],
  ['2026-11-30', 'expense', 'other', 1500, 'Stationery and postage'],
];

export const SAMPLE_BUDGETS = {
  rent: 92000,
  utilities: 19000,
  insurance: 7400,
  subscriptions: 3000,
  groceries: 48000,
  dining: 16000,
  transport: 9000,
  health: 12000,
  leisure: 14000,
  shopping: 22000,
  education: 12000,
  other: 6000,
};

export const SAMPLE_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 600000, saved: 385000, note: 'Six months of fixed costs, kept in a separate account.' },
  { id: 'goal-trip', name: 'Hokkaido family trip', target: 240000, saved: 96000, note: 'Flights, four nights and the seafood budget, next spring.' },
  { id: 'goal-washer', name: 'New washing machine', target: 88000, saved: 61000, note: 'The current one rattles through every spin cycle.' },
];

export function seedState() {
  return {
    entries: ENTRY_ROWS.map(([date, type, category, amount, note], i) => ({
      id: `e${i + 1}`,
      date,
      type,
      category,
      amount,
      note,
    })),
    budgets: { ...SAMPLE_BUDGETS },
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
    nextId: ENTRY_ROWS.length + 1,
  };
}
