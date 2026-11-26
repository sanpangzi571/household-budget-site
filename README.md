# NestEgg — Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sanpangzi571/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sanpangzi571/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

**NestEgg** is a household budget site that runs entirely offline, from its own files, on a desktop and on a phone. It is an entry for the [make.fun best household budget site competition](https://make.fun/c/best-household-budget-site-20261126-1457).

## What it does

A fictional household — the Riveras, two working parents and two kids — opens with six months of realistic figures already in place, so every page works the moment it loads. Everything is stored in the browser's localStorage; nothing leaves the device.

- **Dashboard** — income vs spending for the month, money left to spend, a savings rate, a donut of spending by category, six months of income-vs-spending bars, budget watch, recent transactions and savings goals at a glance.
- **Transactions** — the full ledger: add, edit and delete entries, filter by category, type or a search of the notes. Totals update everywhere at once.
- **Budgets** — one monthly limit per category with a live progress bar. Type a new limit and it saves on the spot; over-budget categories say so in plain words.
- **Goals** — savings targets with a progress ring. Add money to a goal, start a new one, and watch it reach 100%.
- **Reports** — the month explained in plain language: six-month trends, a category table against budget, computed insights (biggest cost, change on last month, daily average), and a one-click CSV export of the month.
- **Settings** — rename the household, add or remove members, switch currency (USD / EUR / GBP), set the payday, reload the example data or wipe everything.

## How it is built

- `app/` — the site as static files, no build step: `index.html`, one stylesheet, and small ES modules with one clear job each (`store.js` for data, `charts.js` for hand-drawn SVG charts, one module per page). No framework, no CDN, no network request of any kind.
- `main.ts` — the Node 22 dossier program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders taken with Playwright + local Chromium, one at phone size; two of them drive a real interaction first (adding a transaction, adding money to a goal).
- `vendor/makefun-frontend.ts` — copied from the competition kit, unchanged.

## Run it locally

```sh
# serve app/ with any static server, e.g.:
python3 -m http.server 8080 --directory app
# then open http://localhost:8080
```

Build the dossier the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
