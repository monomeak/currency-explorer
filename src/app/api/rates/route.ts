import { NextRequest, NextResponse } from "next/server";
import { fetchLatestRates } from "@/server/providers/exchange-rate-api";
import { errorResponse } from "@/server/http";

export async function GET(request: NextRequest) {
  try {
    const base = (
      request.nextUrl.searchParams.get("base") ?? "USD"
    ).toUpperCase();
    return NextResponse.json(await fetchLatestRates(base));
  } catch (error) {
    return errorResponse(error);
  }
}
