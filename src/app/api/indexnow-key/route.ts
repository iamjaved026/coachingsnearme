import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

const KEY_RE = /^[a-fA-F0-9-]{24,128}$/;

export async function GET(request: NextRequest) {
  const key = (request.nextUrl.searchParams.get("key") || "").trim();
  if (!KEY_RE.test(key)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const localKey = (process.env.INDEXNOW_KEY || "").trim();
  if (localKey) {
    if (localKey !== key) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return new NextResponse(localKey, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${getApiBaseUrl()}/v1/seo/indexnow-key/${encodeURIComponent(key)}`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const body = (await res.text()).trim();
      if (body === key) {
        return new NextResponse(body, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      }
    }
  } catch {
    // Fall through to 404
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
