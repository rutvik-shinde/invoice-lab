# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Angular 17 CLI app (standalone components, no NgModules), npm.

- `npm start` — dev server at http://localhost:4200
- `npm run build` — production build to `dist/invoice-lab` (budgets: 500kb warn / 1mb error initial; **2kb warn / 4kb error per component stylesheet**)
- `npm test` — Karma + Jasmine (Chrome). Single spec: `npx ng test --include src/app/path/to/file.spec.ts`; one-shot run: add `--watch=false`
- No linter or e2e runner is configured. There are currently no `*.spec.ts` files.

TypeScript runs with `strict` plus `strictTemplates`, `noPropertyAccessFromIndexSignature` and `noImplicitReturns`, so template and index-access errors fail the build.

## Architecture

```
src/app/
  app.config.ts / app.routes.ts   providers + lazy routes (loadComponent per page)
  transloco-loader.ts             loads /assets/i18n/<lang>.json
  ng-base/src/                    non-UI layer
    data/index-db/                LocalDbService: simulated IndexedDB (in-memory, 150ms latency)
    models/models.ts              Product, Client, Invoice, InvoiceItem, InvoiceStatus
    services/data.services.ts     ProductService / ClientService / InvoiceService
    services/invoice-totals.service.ts   all money math
  ng-components/<domain>/<feature>/      page components (product, client, sale)
```

Data flow: component → `*Service` (wraps the DB's Promises in `from(...)` to return Observables) → `LocalDbService`. Components never call `LocalDbService` directly.

- **`ng-base/src/data/` is a protected area.** The file header says past sync bugs came from the data layer — do not modify this folder without asking the user first. The DB is seeded deterministically (seed 42: 5000 products, 2000 clients, 1500 invoices) and is rebuilt on each page load; `put()` mutates the in-memory arrays only.
- **Invoice money rules live only in `InvoiceTotalsService`.** Rule: `total = sum(price × qty) − discount + tax on the discounted amount`, rounding to 2 decimals per line/component. Components (e.g. invoice status in `InvoiceListComponent.getStatus`) should derive amounts from this service rather than recomputing.
- `InvoiceItem` snapshots `price` and `taxRate` from the product at creation time; don't re-read them from `Product` when computing totals.

## Conventions

- **i18n via Transloco**: all user-visible text uses keys (`{{ 'invoice.total' | transloco }}`). Languages are `en` and `hi` (`src/assets/i18n/`); add every new key to **both** files.
- `ProductListComponent` is the most modern pattern in the repo: `OnPush`, `inject()`, a single `vm$` stream consumed with `async`, and CDK virtual scrolling for the 5000-row list. The client/invoice components still use constructor injection, manual `subscribe`, and `*ngFor` over full lists.
- New components: standalone, SCSS (keep per-component styles small because of the 2kb budget), selector prefix `app`.
