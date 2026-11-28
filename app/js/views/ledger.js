// Ledger: every entry for the month, with a working form to add, edit and
// delete entries, filters by kind and category, and the month totals the
// dashboard uses. Also home to the data tools: CSV export, restoring the
// sample household, and erasing everything.

import { esc, monthNav } from '../html.js';
import { entriesInMonth, summarizeMonth } from '../model.js';
import { formatYen, monthKeyOf, parseAmount } from '../money.js';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryById } from '../sample-data.js';
import { addEntry, deleteEntry, eraseAllData, restoreSampleData, updateEntry } from '../store.js';

function categoryOptions(selected, type) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
}

function downloadCsv(rows, month) {
  const lines = ['date,type,category,amount,note'];
  for (const e of rows) {
    const note = `"${String(e.note || '').replace(/"/g, '""')}"`;
    lines.push(`${e.date},${e.type},${categoryById(e.category).name},${e.amount},${note}`);
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kakeibo-${month}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function render(root, { state, month, rerender }) {
  const summary = summarizeMonth(state.entries, month);
  const filter = new URLSearchParams(location.hash.split('?')[1] || '');
  const kindFilter = filter.get('kind') || 'all';
  const catFilter = filter.get('cat') || 'all';
  let rows = entriesInMonth(state.entries, month);
  if (kindFilter !== 'all') rows = rows.filter((e) => e.type === kindFilter);
  if (catFilter !== 'all') rows = rows.filter((e) => e.category === catFilter);

  const allCats = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const rowsHtml = rows
    .map(
      (e) => `<tr data-id="${e.id}">
        <td>${esc(e.date.slice(5))}</td>
        <td><span class="dot" style="background:${categoryById(e.category).color}"></span>${esc(categoryById(e.category).name)}</td>
        <td class="note-cell">${esc(e.note)}</td>
        <td class="num ${e.type}">${e.type === 'income' ? '+' : '−'}${formatYen(e.amount)}</td>
        <td class="row-actions"><button type="button" class="mini edit-btn">Edit</button><button type="button" class="mini danger delete-btn">Delete</button></td>
      </tr>`,
    )
    .join('');

  root.innerHTML = `
    <div class="page-head">
      <h2>Ledger</h2>
      ${monthNav('ledger', month)}
    </div>
    <section class="panel">
      <h3 id="form-title">Add an entry</h3>
      <form id="entry-form" class="entry-form">
        <label>Date <input type="date" name="date" required value="${month}-01"></label>
        <label>Kind
          <select name="type" id="type-select">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label>Category <select name="category" id="category-select">${categoryOptions('groceries', 'expense')}</select></label>
        <label>Amount (¥) <input type="text" name="amount" inputmode="numeric" required placeholder="1,200"></label>
        <label class="grow">Note <input type="text" name="note" placeholder="What was it for?"></label>
        <button type="submit" class="primary" id="submit-btn">Add entry</button>
        <button type="button" class="mini hidden" id="cancel-edit">Cancel edit</button>
      </form>
    </section>
    <section class="panel">
      <div class="ledger-tools">
        <h3>${rows.length} entries · out ${formatYen(summary.expenses)} · in ${formatYen(summary.income)}</h3>
        <div class="filters">
          <label>Kind
            <select id="kind-filter">
              <option value="all"${kindFilter === 'all' ? ' selected' : ''}>All</option>
              <option value="expense"${kindFilter === 'expense' ? ' selected' : ''}>Expenses</option>
              <option value="income"${kindFilter === 'income' ? ' selected' : ''}>Income</option>
            </select>
          </label>
          <label>Category
            <select id="cat-filter">
              <option value="all">All categories</option>
              ${allCats.map((c) => `<option value="${c.id}"${catFilter === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="mini" id="export-btn">Export CSV</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="ledger-table">
          <thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
          <tbody>${rowsHtml || '<tr><td colspan="5" class="muted">No entries match. Add one above, or restore the sample data below.</td></tr>'}</tbody>
        </table>
      </div>
    </section>
    <section class="panel data-panel">
      <h3>Your data</h3>
      <p>Entries live in this browser only — nothing leaves the device. Export a CSV any time you want a copy.</p>
      <div class="data-actions">
        <button type="button" class="mini" id="sample-btn">Restore sample household</button>
        <button type="button" class="mini danger" id="erase-btn">Erase everything</button>
      </div>
    </section>`;

  const form = root.querySelector('#entry-form');
  const typeSelect = root.querySelector('#type-select');
  const catSelect = root.querySelector('#category-select');
  let editingId = null;

  typeSelect.addEventListener('change', () => {
    catSelect.innerHTML = categoryOptions(typeSelect.value === 'income' ? 'salary' : 'groceries', typeSelect.value);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = {
      date: String(data.get('date')),
      type: String(data.get('type')),
      category: String(data.get('category')),
      amount: Math.abs(parseAmount(data.get('amount'))),
      note: String(data.get('note') || ''),
    };
    if (!payload.date || payload.amount <= 0) return;
    if (editingId) updateEntry(editingId, payload);
    else addEntry(payload);
    const targetMonth = monthKeyOf(payload.date);
    if (targetMonth !== month) location.hash = `#/ledger?m=${targetMonth}`;
    else rerender();
  });

  root.querySelector('#cancel-edit').addEventListener('click', () => rerender());

  root.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.closest('tr').dataset.id;
      const entry = state.entries.find((e) => e.id === id);
      if (!entry) return;
      editingId = id;
      form.elements.date.value = entry.date;
      typeSelect.value = entry.type;
      catSelect.innerHTML = categoryOptions(entry.category, entry.type);
      form.elements.amount.value = String(entry.amount);
      form.elements.note.value = entry.note;
      root.querySelector('#form-title').textContent = 'Edit entry';
      root.querySelector('#submit-btn').textContent = 'Save changes';
      root.querySelector('#cancel-edit').classList.remove('hidden');
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  root.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteEntry(btn.closest('tr').dataset.id);
      rerender();
    });
  });

  const applyFilters = () => {
    const kind = root.querySelector('#kind-filter').value;
    const cat = root.querySelector('#cat-filter').value;
    const params = new URLSearchParams({ m: month });
    if (kind !== 'all') params.set('kind', kind);
    if (cat !== 'all') params.set('cat', cat);
    location.hash = `#/ledger?${params.toString()}`;
  };
  root.querySelector('#kind-filter').addEventListener('change', applyFilters);
  root.querySelector('#cat-filter').addEventListener('change', applyFilters);

  root.querySelector('#export-btn').addEventListener('click', () => downloadCsv(entriesInMonth(state.entries, month), month));
  root.querySelector('#sample-btn').addEventListener('click', () => {
    restoreSampleData();
    rerender();
  });
  root.querySelector('#erase-btn').addEventListener('click', () => {
    eraseAllData();
    rerender();
  });
}
