# Architecture

## Data flow

Server Components call server-only services for initial data. Interactive Client Components use TanStack Query to call `/api/*`. Route handlers validate input, call the same server-only services, validate provider output, normalize it, and return typed JSON. Amount edits convert locally from an existing rate snapshot.

## Modules

- `src/server/providers`: provider-specific fetch, timeout, schema, and error mapping.
- `src/server/services`: normalized rates, currency support, and history operations.
- `src/app/api`: public internal contracts and status codes.
- `src/features`: converter, rates, history, favorites, settings, and overview UI.
- `src/lib`: pure math, formatting, API client, and browser storage helpers.

Use Server Components by default. Client Components own forms, charts, tables, and local storage. Query owns remote client state; URL parameters own shareable selections. Avoid a global store until shared state becomes genuinely complex.

## Caching and reliability

Latest rates are published daily by ExchangeRate-API; cache by base for up to one hour initially, then use the provider's `time_next_update_unix` to avoid implying a manual refresh produces new data. Cache currency metadata for a day. Cache completed historical ranges longer than ranges including today. Use bounded timeouts and map 429 and upstream failures into stable errors. Validate all input and provider JSON with Zod. Never accept user-supplied upstream URLs.

## UI and accessibility

Use semantic navigation, labeled inputs, visible keyboard focus, textual source and timestamps, and a table alongside historical charts. Navigation stacks on mobile. Theme preference is handled by next-themes.

## Decision notes

Frankfurter's current v2 API has broader currency coverage than its older API. Historical availability must be checked per pair; the latest-rate provider's currency set does not guarantee a historical series. Display each provider's identity wherever its data appears.
