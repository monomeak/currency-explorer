import { NextRequest, NextResponse } from "next/server";
import {
  fetchLatestRates,
  RateProviderError,
} from "@/server/providers/exchange-rate-api";

export function errorResponse(error: unknown) {
  const code =
    error instanceof RateProviderError ? error.code : "INTERNAL_SERVER_ERROR";
  const status = {
    INVALID_CURRENCY: 400,
    UNSUPPORTED_CURRENCY: 422,
    RATE_LIMIT_EXCEEDED: 503,
    UPSTREAM_TIMEOUT: 504,
    UPSTREAM_API_ERROR: 502,
    INTERNAL_SERVER_ERROR: 500,
  }[code];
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

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await fetchLatestRates(request.nextUrl.searchParams.get("base") ?? "USD"),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
