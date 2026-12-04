# Currency Explorer — project scope

Currency Explorer is a responsive Next.js 16 practice application for reference exchange rates. It has no account, database, trading, or separate backend.

## MVP

Build an overview, converter, and searchable rate table with a selectable base, source and update time, responsive navigation, themes, and loading and error states. Prioritize USD, KHR, THB, VND, CNY, JPY, EUR, SGD, KRW, and GBP. Historical charts follow after the MVP. Favorites and settings are out of scope per the developer's latest direction.

## User outcomes

- Convert a nonnegative amount using one fetched latest-rate snapshot.
- Browse and sort supported rates, including inverse rates.
- Tell when and from where a reference rate came.
- Recover from network and provider errors.

Rates are informational and may differ from bank or money exchange quotes. Never fabricate rates or missing historical observations.

The USD/KHR converter includes an optional illustrative buy/sell estimate using a spread entered by the user. No provider buy/sell quote is claimed and no trading is performed.

## Constraints

Use Next.js App Router, TypeScript, pnpm, Tailwind, and server-side provider access. Use browser storage only for preferences. Keep provider contracts behind internal route handlers. No credentials are needed for the selected public endpoints.
