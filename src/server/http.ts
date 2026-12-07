import "server-only";
import { NextResponse } from "next/server";
import { RateProviderError } from "@/server/providers/exchange-rate-api";

const statusByCode = {
  INVALID_CURRENCY: 400,
  UNSUPPORTED_CURRENCY: 422,
  RATE_LIMIT_EXCEEDED: 503,
  UPSTREAM_TIMEOUT: 504,
  UPSTREAM_API_ERROR: 502,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/** Map any thrown value to the documented `{ code, message, status }` body. */
export function errorResponse(error: unknown) {
  const code =
    error instanceof RateProviderError ? error.code : "INTERNAL_SERVER_ERROR";
  const status = statusByCode[code];
  return NextResponse.json(
    {
      code,
      message:
        error instanceof RateProviderError
          ? error.message
          : "An unexpected error occurred.",
      status,
    },
    { status },
  );
}
