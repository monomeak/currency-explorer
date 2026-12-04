import { NextResponse } from "next/server";
import { getCurrencies } from "@/server/services/currencies";
import { errorResponse } from "../rates/route";
export async function GET() {
  try {
    return NextResponse.json({ data: await getCurrencies() });
  } catch (error) {
    return errorResponse(error);
  }
}
