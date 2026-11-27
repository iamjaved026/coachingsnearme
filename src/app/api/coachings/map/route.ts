import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const qs = req.nextUrl.searchParams.toString();
    const upstream = await fetch(`${getApiBaseUrl()}/v1/coachings/map${qs ? `?${qs}` : ""}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(6000),
    });
    const json = await upstream.json();
    return NextResponse.json(json, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, error: { message: "Map service temporarily unavailable." } },
      { status: 503 }
    );
  }
}
