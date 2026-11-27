import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slugOrId, type, ...rest } = body || {};
    const endpoint = type === "claim" ? "claim" : "report";
    const clientIp =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";

    const upstream = await fetch(
      `${getApiBaseUrl()}/v1/coachings/${encodeURIComponent(String(slugOrId || ""))}/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": clientIp,
        },
        body: JSON.stringify(rest),
        signal: AbortSignal.timeout(8000),
      }
    );

    const json = await upstream.json().catch(() => ({}));
    return NextResponse.json(json, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, error: { message: "Unable to submit request right now." } },
      { status: 503 }
    );
  }
}
