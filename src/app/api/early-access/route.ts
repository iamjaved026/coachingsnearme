import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clientIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";

    const upstream = await fetch(`${getApiBaseUrl()}/v1/waitlist/early-access`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": clientIp,
        "user-agent": req.headers.get("user-agent") || "CoachingsNearMe-Web",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

    const json = await upstream.json().catch(() => ({}));
    return NextResponse.json(json, { status: upstream.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: { message: "Unable to reach waitlist servers right now. Please try again shortly." },
      },
      { status: 503 }
    );
  }
}
