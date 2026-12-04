# Testing strategy

Use Vitest for pure math, formatting, date validation, normalization, and storage helpers. Use React Testing Library for converter validation, swapping, search, favorites, and request states. Mock fetch at the provider boundary for route tests: success, malformed JSON, timeout, 429, and unsupported pair.

Use Playwright with deterministic internal API fixtures for user journeys: overview loads, USD→KHR conversion, zero and invalid amounts, swap, base selection, table search and sorting, theme persistence, errors and retry, and mobile navigation. Add history and favorites journeys in their milestones. Do not assert live numeric rates. Keep one optional manual smoke check for the public providers.

After each implementation task run relevant tests, ESLint, TypeScript checking, and a production build when routing or build configuration changes. Record actual commands and results in the milestone checklist. Check keyboard access and responsive layout manually at mobile and desktop widths.
