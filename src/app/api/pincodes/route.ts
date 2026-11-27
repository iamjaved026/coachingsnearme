import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get("pincode")?.trim() || "";
  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { success: false, error: { message: "Valid 6-digit pincode required" } },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(`${getApiBaseUrl()}/v1/pincodes/${pincode}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    const json = await upstream.json();
    return NextResponse.json(json, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, error: { message: "Unable to resolve pincode right now" } },
      { status: 503 }
    );
  }
}
