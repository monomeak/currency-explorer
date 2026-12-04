# Currency Explorer — Frontend Development Project

## 1. Project Overview

Build a modern, responsive currency exchange rate application called **Currency Explorer** using Next.js.

The application allows users to explore global exchange rates, convert currencies, visualize historical exchange rate trends, and save frequently used currencies.

The project is intended as a hands-on frontend engineering practice project, focusing on modern React patterns, Next.js server capabilities, external API integration, data fetching, caching, component architecture, and user experience.

The application should work independently without a dedicated backend service or database.

## 2. Project Objectives

- Understand Next.js App Router architecture.
- Understand Server Components and Client Components.
- Integrate real-world external APIs.
- Use Next.js Route Handlers as a lightweight Backend for Frontend (BFF).
- Implement server-side data fetching and caching.
- Manage asynchronous server state using TanStack Query.
- Build reusable and maintainable UI components.
- Implement interactive data visualization.
- Manage user preferences using browser storage.
- Handle loading, error, empty, and success states.
- Practice responsive design and accessibility.
- Implement automated frontend and end-to-end testing.

## 3. Technology Stack

### Core Technologies

- Next.js 16 — App Router
- React
- TypeScript
- pnpm

### UI and Styling

- Tailwind CSS
- Shadcn UI ?preset=bbVJxYW
- Lucide React
- Flag Icons
- next-themes
- Recharts

### Data and State Management

- TanStack React Query
- TanStack Table
- Native Fetch API
- Zod
- React Hook Form, where necessary
- LocalStorage
- Zustand, only if shared client state becomes complex

### Testing

- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier

### Deployment

- Vercel or another Next.js-compatible hosting platform

## 4. Project Constraints

The application must not introduce:

- A separate NestJS, Express, or Spring Boot backend.
- PostgreSQL, MySQL, MongoDB, or another database server.
- User registration or authentication.
- Payment processing.
- Microservice architecture.
- Unnecessary global state management.
- Real currency trading functionality.

Use Next.js server capabilities and external APIs as the primary data layer.

## 5. External API Integration

### 5.1 ExchangeRate-API

Use ExchangeRate-API for the latest available exchange rates.

Documentation:

https://www.exchangerate-api.com/docs/free

Example endpoint:

```http
GET https://open.er-api.com/v6/latest/USD
```

Responsibilities:

- Retrieve exchange rates.
- Support different base currencies.
- Retrieve the last updated timestamp.
- Retrieve the next scheduled update timestamp.
- Provide conversion rate data.

Respect the provider's attribution requirements, caching rules, and rate limits.

### 5.2 Frankfurter API

Use Frankfurter for historical exchange rate information.

Documentation:

https://frankfurter.dev/

Responsibilities:

- Retrieve historical exchange rates.
- Retrieve exchange rate time-series data.
- Support historical trend visualization.
- Retrieve supported currency information.

Verify supported currencies and the current API contract before implementation.

If historical data is unavailable for a currency pair, display an appropriate empty state instead of generating artificial data.

Do not silently combine rates from different providers without identifying their sources.

## 6. Application Architecture

Follow a single-application Next.js architecture.

```text
Browser
    |
    v
Next.js Application
    |
    ├── Server Components
    ├── Client Components
    ├── TanStack Query
    ├── Feature Modules
    └── Next.js Route Handlers
            |
            ├── ExchangeRate-API
            └── Frankfurter API

Browser Storage
    |
    ├── Favorite currencies
    ├── Default base currency
    ├── Theme preferences
    └── Application settings
```

The Next.js server should be responsible for:

- Fetching external API data.
- Validating request parameters.
- Validating external API responses.
- Normalizing provider-specific responses.
- Handling upstream API errors.
- Managing server-side caching.
- Protecting API credentials if required in the future.

The frontend should consume consistent internal API contracts rather than depending directly on third-party response structures.

## 7. Core Functional Requirements

### 7.1 Overview

Create an overview page that provides a quick summary of popular currency exchange rates.

Include:

- Currency converter.
- Popular currency pairs.
- Latest available exchange rates.
- Selected currency historical chart.
- Favorite currencies.
- Last updated timestamp.
- Quick navigation to all exchange rates.

Prioritize currencies relevant to Cambodian users:

- USD — US Dollar
- KHR — Cambodian Riel
- THB — Thai Baht
- VND — Vietnamese Dong
- CNY — Chinese Yuan
- JPY — Japanese Yen
- EUR — Euro
- SGD — Singapore Dollar
- KRW — South Korean Won
- GBP — British Pound

### 7.2 Currency Converter

Allow users to convert an amount between two supported currencies

Features:

- Source currency selection.
- Target currency selection.
- Searchable currency selector.
- Currency flags and names.
- Numeric amount input.
- Automatic conversion.
- Swap source and target currencies.
- Display the current conversion rate.
- Copy conversion result.
- Display rate source and last updated timestamp.

Example:

```text
From: USD
Amount: 100

To: KHR
Result: Calculated using the latest available rate
```

Conversion formula:

```text
Converted Amount = Input Amount × Exchange Rate
```

When converting using a common base currency:

```text
Cross Rate = Target Currency Rate / Source Currency Rate
```

Validation:

- Amount must be a valid finite number.
- Amount must not be negative.
- Currency codes must be supported.
- Handle zero amounts.
- Handle identical source and target currencies.
- Handle unavailable conversion rates.
- Avoid unnecessary rounding during intermediate calculations.

Currency conversion should happen locally after the required rates have been fetched. Do not send an API request every time the user changes the amount.

### 7.3 Exchange Rate Explorer

Create a page displaying all available exchange rates.

Include:

- Base currency selector.
- Search by currency code or name.
- Sort by currency code.
- Sort by currency name.
- Sort by exchange rate.
- Favorite currency action.
- Pagination, if appropriate.
- Responsive table.
- Refresh action.
- Data source attribution.

Suggested table columns:

| Currency       | Code | Exchange Rate | Inverse Rate | Favorite |
| -------------- | ---- | ------------- | ------------ | -------- |
| Cambodian Riel | KHR  | Rate          | Inverse      | Action   |
| Thai Baht      | THB  | Rate          | Inverse      | Action   |
| Euro           | EUR  | Rate          | Inverse      | Action   |

Use TanStack Table for sorting, filtering, and pagination.

Since the API returns a relatively small dataset, perform table operations on the client side.

### 7.4 Historical Exchange Rate Trends

Allow users to explore how exchange rates change over time.

Features:

- Source currency selection.
- Target currency selection.
- Interactive line chart.
- Date range selection.
- Custom date range.
- Chart tooltip.
- Historical exchange rate table.
- Percentage change.
- Highest exchange rate within the selected period.
- Lowest exchange rate within the selected period.
- Average exchange rate within the selected period.

Supported periods:

- 7 days
- 30 days
- 90 days
- 6 months
- 1 year
- Custom range

Use Recharts for data visualization.

Historical change calculation:

```text
Change = Latest Rate - Earliest Rate

Percentage Change =
    ((Latest Rate - Earliest Rate) / Earliest Rate) × 100
```

Calculate historical statistics using actual observations returned by the same provider.

Do not fabricate missing dates, weekend rates, or unsupported currency information.

### 7.5 Favorite Currencies

Allow users to save frequently used currencies or currency pairs.

Features:

- Add currency to favorites.
- Remove currency from favorites.
- Add a currency pair to favorites.
- Display favorite currencies on the overview page.
- Convert using a saved currency pair.
- Persist favorites using LocalStorage.

No authentication is required.

### 7.6 Application Settings

Allow users to personalize their experience.

Settings:

- Default base currency.
- Default target currency.
- Light theme.
- Dark theme.
- System theme.
- Preferred decimal precision.
- Reset application preferences.

Persist settings locally in the browser.

### 7.7 About and Data Sources

Create an information page or dialog explaining:

- Application purpose.
- Exchange rate data providers.
- Data update frequency.
- Rate calculation methodology.
- API attribution.
- Limitations of the exchange rate information.

Clearly communicate that displayed rates are reference rates and may differ from actual bank, payment provider, or money exchange rates.

## 8. Application Routes

```text
/                   Overview
/converter          Currency converter
/rates              Exchange rate explorer
/history            Historical exchange rates
/favorites          Favorite currencies
/settings           Application settings
/about              Application and data sources
```

Use URL search parameters for shareable filters where appropriate.

Examples:

```text
/converter?from=USD&to=KHR&amount=100

/rates?base=USD&search=KHR

/history?from=USD&to=JPY&period=30d
```

Ensure browser back and forward navigation works correctly.

## 9. Internal API Design

Implement API endpoints using Next.js Route Handlers.

### Latest Exchange Rates

```http
GET /api/rates?base=USD
```

Query parameters:

| Parameter | Type   | Required | Default |
| --------- | ------ | -------- | ------- |
| base      | string | No       | USD     |

Normalized response example:

```json
{
  "base": "USD",
  "rates": {
    "KHR": 4000,
    "EUR": 0.92,
    "THB": 34
  },
  "updatedAt": "2026-01-01T00:00:00Z",
  "nextUpdateAt": "2026-01-02T00:00:00Z",
  "source": "ExchangeRate-API"
}
```

The values above are illustrative fixtures, not actual exchange rates.

### Supported Currencies

```http
GET /api/currencies
```

Normalized response example:

```json
{
  "data": [
    {
      "code": "USD",
      "name": "US Dollar"
    },
    {
      "code": "KHR",
      "name": "Cambodian Riel"
    }
  ]
}
```

Use a reliable currency metadata source and ensure the supported currency list matches the capabilities of each provider.

### Historical Exchange Rates

```http
GET /api/rates/history?from=USD&to=JPY&startDate=2026-01-01&endDate=2026-01-31
```

Query parameters:

| Parameter | Type   | Required |
| --------- | ------ | -------- |
| from      | string | Yes      |
| to        | string | Yes      |
| startDate | date   | Yes      |
| endDate   | date   | Yes      |

Normalized response example:

```json
{
  "from": "USD",
  "to": "JPY",
  "startDate": "2026-01-01",
  "endDate": "2026-01-31",
  "rates": [
    {
      "date": "2026-01-02",
      "rate": 150.25
    }
  ],
  "source": "Frankfurter"
}
```

Validate:

- Currency codes.
- Supported currency pairs.
- Date formats.
- Start date and end date ordering.
- Future dates.
- Maximum supported date range.

### Standard Error Response

```json
{
  "code": "UPSTREAM_API_ERROR",
  "message": "Unable to retrieve exchange rates.",
  "status": 502
}
```

Suggested error codes:

```text
INVALID_CURRENCY
UNSUPPORTED_CURRENCY
UNSUPPORTED_CURRENCY_PAIR
INVALID_DATE_RANGE
RATE_NOT_AVAILABLE
UPSTREAM_API_ERROR
UPSTREAM_TIMEOUT
RATE_LIMIT_EXCEEDED
INTERNAL_SERVER_ERROR
```

Return appropriate HTTP status codes and never expose internal stack traces.

## 10. Suggested Project Structure

Use a feature-based architecture.

```text
currency-explorer/
├── docs/
│   ├── PROJECT.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DEVELOPMENT_PLAN.md
│   └── TESTING.md
├── public/
├── src/
│   ├── app/
│   │   ├── (main)/
│   │   │   ├── page.tsx
│   │   │   ├── converter/
│   │   │   ├── rates/
│   │   │   ├── history/
│   │   │   ├── favorites/
│   │   │   ├── settings/
│   │   │   ├── about/
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── rates/
│   │   │   │   ├── route.ts
│   │   │   │   └── history/
│   │   │   │       └── route.ts
│   │   │   └── currencies/
│   │   │       └── route.ts
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── loading.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   └── layout/
│   ├── features/
│   │   ├── overview/
│   │   ├── converter/
│   │   ├── exchange-rates/
│   │   ├── history/
│   │   ├── favorites/
│   │   └── settings/
│   ├── server/
│   │   ├── providers/
│   │   │   ├── exchange-rate-api.ts
│   │   │   └── frankfurter-api.ts
│   │   ├── services/
│   │   └── mappers/
│   ├── providers/
│   │   ├── query-provider.tsx
│   │   └── theme-provider.tsx
│   ├── hooks/
│   ├── lib/
│   │   ├── api-client.ts
│   │   ├── storage.ts
│   │   └── utils.ts
│   ├── constants/
│   └── types/
├── e2e/
├── tests/
├── .env.example
├── package.json
├── playwright.config.ts
├── vitest.config.ts
└── README.md
```

Within each feature, introduce folders only when required:

```text
exchange-rates/
├── components/
├── hooks/
├── services/
├── schemas/
├── types/
├── utils/
└── constants/
```

Avoid creating unnecessary empty directories or abstractions.

## 11. Data Fetching and Caching Strategy

### Next.js Server

Use server-side fetching for external API requests.

Implement explicit caching policies:

- Latest exchange rates: cache according to provider update frequency.
- Supported currency metadata: long-lived cache.
- Historical exchange rates: longer cache for completed historical periods.
- Historical ranges containing the current day: shorter cache.

Use Next.js fetch revalidation where appropriate.

Protect server-only modules from being imported into client components.

Server Components should call shared server-side services directly when they need initial data rather than making unnecessary HTTP requests to their own Route Handlers.

### TanStack Query

Use TanStack Query for interactive client-side server-state management.

Suggested query keys:

```ts
["currencies"][("rates", { base: "USD" })][
  ("rates",
  "history",
  {
    from: "USD",
    to: "JPY",
    startDate,
    endDate,
  })
];
```

Implement:

- Appropriate stale times.
- Query caching.
- Conditional queries.
- Request deduplication.
- Background refetching.
- Controlled retry behavior.
- Query cancellation where supported.
- Manual refresh.
- Previous data handling when appropriate.

Do not automatically retry permanent validation errors.

The refresh action should respect upstream caching and rate limits. It must not imply that new market data is available when the provider has not published an update.

## 12. State Management Strategy

Use the appropriate state management mechanism for each requirement.

| State                       | Approach                      |
| --------------------------- | ----------------------------- |
| Exchange rates              | TanStack Query                |
| Historical data             | TanStack Query                |
| Converter amount            | React local state             |
| Selected currencies         | Local state or URL parameters |
| Table filters               | TanStack Table                |
| Shareable filters           | URL search parameters         |
| Favorites                   | LocalStorage with React state |
| Theme                       | next-themes                   |
| Preferences                 | LocalStorage                  |
| Complex shared client state | Zustand, if necessary         |

Do not duplicate server state in Zustand or React Context.

Do not access browser storage directly during server rendering.

Handle hydration correctly when restoring locally stored preferences.

## 13. UI/UX Design Requirements

Create a clean, modern financial utility interface.

### Design Direction

- Minimal and professional.
- Responsive across desktop, tablet, and mobile.
- Neutral color palette with a consistent accent color.
- Clear typography hierarchy.
- Generous whitespace.
- Consistent border radius.
- Subtle borders and shadows.
- Accessible color contrast.
- Clear financial data presentation.

### Application Layout

Desktop:

- Header or compact sidebar navigation.
- Main content area.
- Responsive card grid.
- Currency conversion panel.
- Exchange rate table.
- Historical chart.

Mobile:

- Compact navigation.
- Stacked cards.
- Full-width converter.
- Responsive currency selection.
- Scrollable or simplified data tables.

### Reusable Components

Build components such as:

```text
AppHeader
AppSidebar
PageHeader
CurrencyFlag
CurrencySelect
CurrencyAmountInput
CurrencyConverter
CurrencyRateCard
ExchangeRateTable
ExchangeRateChart
DateRangeSelector
FavoriteButton
RateChangeIndicator
DataSourceBadge
LastUpdated
ThemeToggle
LoadingSkeleton
EmptyState
ErrorState
```

### UI States

Every data-driven feature must support:

- Initial loading.
- Background fetching.
- Successful response.
- Empty results.
- Invalid input.
- Unavailable currency.
- Network failure.
- API rate limit.
- Retry action.

Use skeletons instead of unnecessary full-page loading spinners.

Avoid displaying a blank screen while fetching data.

## 14. Internationalization and Formatting

Initially support English.

Design the application so Khmer localization can be introduced later without restructuring all components.

Use built-in JavaScript internationalization utilities:

```ts
Intl.NumberFormat;
Intl.DateTimeFormat;
```

Requirements:

- Format currency amounts correctly.
- Support different currency decimal conventions.
- Format exchange rates with suitable precision.
- Format dates according to the selected locale.
- Display ISO currency codes alongside symbols where ambiguity exists.
- Use consistent formatting throughout the application.

## 15. Accessibility

Implement basic WCAG-oriented accessibility practices:

- Semantic HTML.
- Accessible form labels.
- Keyboard navigation.
- Visible focus indicators.
- Accessible dialogs and dropdowns.
- Descriptive button labels.
- Screen reader-friendly tables.
- Text alternatives for flag icons.
- Chart information available in textual or tabular format.
- Do not rely solely on color to indicate increases or decreases.

## 16. Performance Requirements

- Prefer Server Components by default.
- Use Client Components only when interactivity or browser APIs are required.
- Avoid unnecessary client-side JavaScript.
- Prevent repeated external API requests.
- Lazy-load heavy chart components where beneficial.
- Keep currency conversion calculations lightweight.
- Avoid unnecessary useEffect usage.
- Avoid unnecessary memoization.
- Prevent hydration mismatches.
- Avoid fetching data in multiple components when a shared query is sufficient.

## 17. Security and Reliability

Although the application does not require authentication:

- Validate all external input using Zod.
- Validate external API response structures.
- Use predefined upstream API URLs.
- Do not accept arbitrary upstream URLs from users.
- Apply request timeouts.
- Handle third-party API failures gracefully.
- Do not expose private API keys to the browser.
- Do not store sensitive financial information.
- Respect provider rate limits.
- Avoid exposing raw provider errors.

## 18. Testing Strategy

### Unit Testing

Test:

- Currency conversion calculations.
- Cross-rate calculations.
- Currency amount formatting.
- Percentage change calculations.
- Historical statistics.
- Date-range validation.
- API response transformation.
- Preference and favorite management.

### Component Testing

Test:

- Currency selector.
- Currency converter.
- Amount validation.
- Currency swap action.
- Exchange rate search.
- Table filtering.
- Favorite toggle.
- Loading and error states.

### API Integration Testing

Test:

- Valid base currency.
- Invalid currency code.
- Unsupported currency.
- Valid historical date range.
- Invalid historical date range.
- External API timeout.
- External API error.
- Malformed external API response.
- API rate-limit response.

### End-to-End Testing

Use Playwright to cover:

| Test ID | Scenario                                    |
| ------- | ------------------------------------------- |
| CE001   | Open the overview page                      |
| CE002   | Display exchange rates successfully         |
| CE003   | Convert USD to KHR                          |
| CE004   | Swap source and target currencies           |
| CE005   | Convert zero amount                         |
| CE006   | Reject invalid amount                       |
| CE007   | Change base currency                        |
| CE008   | Search for a currency                       |
| CE009   | Sort exchange rate table                    |
| CE010   | View historical exchange rates              |
| CE011   | Change historical date range                |
| CE012   | Add currency to favorites                   |
| CE013   | Remove currency from favorites              |
| CE014   | Restore favorites after page reload         |
| CE015   | Switch application theme                    |
| CE016   | Restore application preferences             |
| CE017   | Handle API failure                          |
| CE018   | Retry failed requests                       |
| CE019   | Verify mobile layout                        |
| CE020   | Handle unsupported historical currency pair |

Use deterministic mocked API responses for automated tests to avoid flaky tests caused by changing external exchange rates.

Keep a separate optional smoke test for real external API integration.

## 19. Development Milestones

### Phase 0 — Planning and Documentation

- Review project requirements.
- Verify external API documentation.
- Identify provider limitations.
- Define MVP scope.
- Define internal API contracts.
- Prepare architecture documentation.
- Prepare development tasks.
- Prepare testing strategy.

### Phase 1 — Project Foundation

- Initialize Next.js with TypeScript.
- Configure pnpm.
- Configure Tailwind CSS.
- Install Shadcn UI.
- Configure ESLint and Prettier.
- Configure theme provider.
- Build application layout.
- Implement responsive navigation.

### Phase 2 — External API Integration

- Implement ExchangeRate-API provider.
- Implement Frankfurter provider.
- Implement response validation.
- Implement provider response mapping.
- Implement Next.js Route Handlers.
- Configure caching.
- Implement standard error handling.
- Test internal endpoints using Postman or curl.

### Phase 3 — Currency Converter

- Build currency selector.
- Build amount input.
- Implement currency conversion utility.
- Implement swap functionality.
- Integrate live reference rates.
- Handle validation and unavailable rates.
- Add shareable URL parameters.

### Phase 4 — Exchange Rate Explorer

- Build exchange rate table.
- Integrate TanStack Query.
- Implement currency search.
- Implement sorting.
- Implement base currency selection.
- Implement loading and error states.
- Display data freshness information.

### Phase 5 — Historical Analytics

- Integrate historical API.
- Build historical chart.
- Implement period selection.
- Implement custom date ranges.
- Implement historical statistics.
- Handle unavailable historical data.

### Phase 6 — Personalization

- Implement favorite currencies.
- Implement favorite currency pairs.
- Implement LocalStorage persistence.
- Implement application settings.
- Integrate favorites into the overview page.
- Implement theme and formatting preferences.

### Phase 7 — Quality and Deployment

- Improve accessibility.
- Review responsive layouts.
- Add unit tests.
- Add component tests.
- Add Playwright E2E tests.
- Verify production build.
- Review performance.
- Complete README.
- Deploy the application.

## 20. MVP Scope

The first working release should include:

- Responsive application layout.
- Latest exchange rates.
- Currency converter.
- Currency search.
- Base currency selection.
- Exchange rate table.
- Data freshness and source information.
- Light and dark themes.
- Loading and error states.

Implement historical analytics, favorites, and advanced settings after the core MVP is stable.

## 21. Definition of Done

A feature is considered complete when:

- Functional requirements are implemented.
- TypeScript types are correctly defined.
- No unnecessary use of `any`.
- Input validation is implemented.
- Loading and error states are handled.
- Responsive behavior is verified.
- Accessibility is considered.
- Relevant automated tests are added.
- Documentation is updated.
- Linting and type checking pass.

The project is considered complete when it also builds successfully and can be deployed as a standalone Next.js application.

## 22. AI Agent Development Instructions

Act as a senior frontend engineer and technical mentor.

The primary objective is learning and understanding, not simply generating a finished application.

Follow these rules:

1. Inspect the existing repository before creating or modifying files.
2. Verify current library documentation and external API contracts.
3. Prepare project documentation before implementing features.
4. Break development into small, independently verifiable tasks.
5. Implement one milestone at a time.
6. Explain important architectural decisions.
7. Explain why a dependency is needed before introducing it.
8. Prefer simple, maintainable solutions over unnecessary abstractions.
9. Follow feature-based architecture.
10. Keep business logic separate from presentation components.
11. Use strict TypeScript.
12. Do not introduce a dedicated backend or database.
13. Do not fabricate exchange rate data in production.
14. Do not introduce unnecessary dependencies.
15. Run linting, type checking, and relevant tests after implementation.
16. Report actual test results and unresolved issues.
17. Update development documentation after each milestone.
18. Suggest meaningful conventional commit messages.
19. Do not automatically commit or push changes without authorization.
20. Identify assumptions and explain any deviations from the agreed requirements.

## 23. Initial Task

Do not implement the entire application immediately.

Start with Phase 0 — Planning and Documentation.

Prepare the following files:

```text
docs/
├── PROJECT.md
├── ARCHITECTURE.md
├── API.md
├── DEVELOPMENT_PLAN.md
└── TESTING.md
```

The development plan should contain:

- Milestones.
- Individual implementation tasks.
- Task dependencies.
- Acceptance criteria.
- Verification steps.
- Progress checklists.
- Suggested commit messages.

Use task identifiers such as:

```text
CE-001 — Initialize project
CE-002 — Configure application layout
CE-003 — Implement exchange rate provider
CE-004 — Implement latest rates endpoint
```

After preparing the documentation, present the proposed architecture, implementation order, dependencies, API limitations, and outstanding decisions for review before proceeding to Phase 1.

Keep the project simple enough for beginner-to-intermediate frontend practice while following professional engineering standards.
