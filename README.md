# Kakeibo Ledger — a household budget book

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/anko65126/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/anko65126/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Kakeibo Ledger** is a household budget book for a family's yen, in the spirit
of the paper kakeibo: write down what came in and what went out, and the book
keeps every total honest. It runs entirely in the browser from its own static
files — no account, no network, nothing sent anywhere — on a desktop and on a
phone.

It opens on a sample household (three months of a Tokyo family's money) so
every page is alive at first sight; clear it from the Ledger page and start
your own book whenever you like.

## What it does

- **Dashboard** — the month at a glance: income, expenses, balance and savings
  rate; a category donut; the budgets that need watching; goal progress; the
  latest entries; and a short "reading the month" written from the figures.
- **Ledger** — every entry for the month, with add / edit / delete, filters by
  kind and category, a CSV export, and the data tools (restore the sample
  household, or erase everything). Entries live in the browser's local storage.
- **Budgets** — a monthly limit per category compared with what the ledger says
  was really spent, fixed costs (rent, utilities, insurance) split from the
  flexible spending a budget can actually steer.
- **Goals** — savings goals with progress, contributions, and a finish-date
  projection at the household's recent saving pace.
- **Reports** — the month-by-month trend, fixed vs flexible, the largest
  expenses, and a category table with shares and per-day averages.

Every figure on every page is computed from the same ledger entries by one
model module, so the pages can never disagree with each other.

## Run it

Serve the site locally (Node 22):

```sh
node serve.ts            # then open http://localhost:8080
```

Hand it in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html` — the page shell: brand, navigation, footer
- `app/style.css` — the paper-ledger design, phone layout included
- `app/js/main.js` — the hash router; each view loads lazily on first visit
- `app/js/money.js` — yen formatting and month arithmetic
- `app/js/sample-data.js` — the sample household: categories, entries, budgets, goals
- `app/js/store.js` — the one state object and every change that may be made to it
- `app/js/model.js` — every figure the site shows, computed from the entries
- `app/js/charts.js` — the donut and trend charts, as inline SVG
- `app/js/views/` — one file per page: dashboard, ledger, budgets, goals, reports
- `screenshots/` — four real renders of the site, listed in `shots.json`

---

Entered in [make.fun's best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) — more bounties like it at [make.fun](https://make.fun/?ref=m2a7shmr&campaign=best-household-budget-site-20261126-1457).
