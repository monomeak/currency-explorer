# Currency Explorer

A small Next.js application for exploring reference exchange rates. It has an overview of popular USD pairs, a converter, a searchable and sortable rates table, and historical trends. Favorites and settings are intentionally omitted.

## Run locally

Requirements: Node.js 20.9+ and pnpm 10.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. No API key or database is needed.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Data

The Next.js server fetches current rates from [ExchangeRate-API](https://www.exchangerate-api.com/docs/free) and history from [Frankfurter](https://frankfurter.dev/). The app shows each source and the latest-rate timestamp. The free latest-rate feed updates daily and may be rate limited. Historical dates are actual provider observations; weekends or unavailable pairs are not filled with invented rates. Rates are for reference and may differ from bank or money exchange quotes.

Internal endpoints are `/api/rates?base=USD`, `/api/currencies`, and `/api/rates/history?from=USD&to=EUR&startDate=2026-01-01&endDate=2026-01-31`. See [docs/API.md](docs/API.md) for the response contracts.

## Implementation notes

Route handlers and Server Components can call server-only provider adapters. Interactive pages use TanStack Query for remote state. The client fetches one USD-based rate table and derives every pair and base locally as cross rates (`usd[to] / usd[from]`), so switching or reversing currencies needs no further request; the cached table stays fresh until the provider's announced next update. Converter, rates, and history selections are mirrored into the URL with debounced `history.replaceState`, so views can be shared and bookmarked. The interface uses Tailwind, the configured shadcn theme, Inter body text, Geist headings, and next-themes. The historical chart uses Recharts and is accompanied by a data table.
