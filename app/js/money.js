// Money and calendar helpers: yen formatting, month keys and date arithmetic.
// Everything here is pure — no DOM, no state — so the same code can be tested
// outside the browser.

export function formatYen(amount) {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}¥${digits}`;
}

export function parseAmount(text) {
  const cleaned = String(text ?? '').replace(/[^0-9.-]/g, '');
  const value = Number(cleaned);
  return Number.isFinite(value) ? Math.round(value) : 0;
}

// A month key is "YYYY-MM". Dates inside the app are "YYYY-MM-DD" strings.
export function monthKeyOf(dateText) {
  return String(dateText).slice(0, 7);
}

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${names[month - 1]} ${year}`;
}

export function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function daysInMonth(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function dayOf(dateText) {
  return Number(String(dateText).slice(8, 10));
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}
