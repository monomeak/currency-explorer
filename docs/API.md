# Internal API contracts

All responses are JSON. Codes are uppercase ISO 4217-like three-letter codes, but membership is checked against provider-supported currencies. Validation failures return 400 or 422. Upstream timeout returns 504, rate limit 503, other upstream failure 502. Errors use `{ "code": string, "message": string, "status": number }`; stack traces and raw upstream bodies are never returned.

## `GET /api/rates?base=USD`

Returns `{ base, rates, updatedAt, nextUpdateAt, source: "ExchangeRate-API" }`. `rates` maps supported codes to positive finite numbers. Default base is USD. Unknown supported-code syntax is `INVALID_CURRENCY`; unavailable base is `UNSUPPORTED_CURRENCY`.

Source: `https://open.er-api.com/v6/latest/{base}`. Validate `result`, `base_code`, `rates`, `time_last_update_unix`, and `time_next_update_unix`. The open endpoint requires a visible [attribution link](https://www.exchangerate-api.com) on pages using its rates, updates daily, permits caching, and returns HTTP 429 when limited. [Provider documentation](https://www.exchangerate-api.com/docs/free).

## `GET /api/currencies`

Returns `{ data: [{ code, name, latestSupported, historySupported }] }`. Build names from reliable currency metadata and intersect latest support with the actual rates response. Frankfurter support comes from its v2 currencies endpoint. UI must distinguish history support; a listed currency alone does not promise every historical pair/date is available.

## `GET /api/rates/history`

Required: `from`, `to`, `startDate`, `endDate`. Returns `{ from, to, startDate, endDate, rates: [{ date, rate }], source: "Frankfurter" }`. Dates are ISO calendar dates; start must be at or before end; end cannot be future; cap ranges at one year for the initial UI. Empty observations return `rates: []` rather than invented weekend data. Unsupported pairs return `UNSUPPORTED_CURRENCY_PAIR`.

Source: `https://api.frankfurter.dev/v2/rates?base={from}&quotes={to}&from={startDate}&to={endDate}`. Current v2 time-series data is row based; validate each observation's date, base, quote, and positive rate before normalization. Frankfurter can blend multiple providers by default; label history as Frankfurter reference rates. [Provider documentation](https://frankfurter.dev/).

## Error codes

`INVALID_CURRENCY`, `UNSUPPORTED_CURRENCY`, `UNSUPPORTED_CURRENCY_PAIR`, `INVALID_DATE_RANGE`, `RATE_NOT_AVAILABLE`, `UPSTREAM_API_ERROR`, `UPSTREAM_TIMEOUT`, `RATE_LIMIT_EXCEEDED`, `INTERNAL_SERVER_ERROR`.
