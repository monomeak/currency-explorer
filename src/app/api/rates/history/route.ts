import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getHistoricalCurrencies,
  getHistory,
} from "@/server/providers/frankfurter-api";
import { errorResponse } from "@/server/http";

const query = z.object({
  from: z.string().regex(/^[A-Z]{3}$/),
  to: z.string().regex(/^[A-Z]{3}$/),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
});
export async function GET(request: NextRequest) {
  const parsed = query.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success)
    return NextResponse.json(
      {
        code: "INVALID_DATE_RANGE",
        message: "Valid currencies and dates are required.",
        status: 400,
      },
      { status: 400 },
    );
  const { from, to, startDate, endDate } = parsed.data;
  const today = new Date().toISOString().slice(0, 10);
  const span = Date.parse(endDate) - Date.parse(startDate);
  if (
    startDate > endDate ||
    endDate > today ||
    span > 366 * 86400000 ||
    from === to
  )
    return NextResponse.json(
      {
        code: "INVALID_DATE_RANGE",
        message:
          "Choose different currencies and a valid range of up to one year.",
        status: 400,
      },
      { status: 400 },
    );
  try {
    const supported = await getHistoricalCurrencies();
    if (!supported.has(from) || !supported.has(to))
      return NextResponse.json(
        {
          code: "UNSUPPORTED_CURRENCY_PAIR",
          message: "Historical rates are unavailable for this pair.",
          status: 422,
        },
        { status: 422 },
      );
    return NextResponse.json(await getHistory(from, to, startDate, endDate));
  } catch (error) {
    return errorResponse(error);
  }
}
