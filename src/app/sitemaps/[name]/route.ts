import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

const VALID_CHILD_SITEMAP_RE =
  /^(static|locations|(?:coachings|images|batches|courses|instructors)-\d+)\.xml$/;

function buildEmergencyStaticXml(): string {
  const origin = siteConfig.url.replace(/\/+$/, "");
  const paths = ["/", "/map", "/early-access", "/about", "/contact", "/privacy", "/terms"];
  const items = paths.map((p) =>
    [
      "  <url>",
      `    <loc>${origin}${p === "/" ? "/" : p}</loc>`,
      "    <lastmod>2026-12-05T00:00:00.000Z</lastmod>",
      "  </url>",
    ].join("\n")
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...items,
    "</urlset>",
  ].join("\n");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const cleanName = (name || "").trim().toLowerCase();

  if (!VALID_CHILD_SITEMAP_RE.test(cleanName)) {
    return NextResponse.json({ error: "Sitemap not found" }, { status: 404 });
  }

  const upstreamUrl = `${getApiBaseUrl()}/v1/seo/sitemaps/${encodeURIComponent(cleanName)}`;
  const headers: Record<string, string> = {
    Accept: "application/xml",
    "Accept-Encoding": "identity",
  };
  const ifNoneMatch = request.headers.get("if-none-match");
  if (ifNoneMatch) headers["If-None-Match"] = ifNoneMatch;
  const ifModifiedSince = request.headers.get("if-modified-since");
  if (ifModifiedSince) headers["If-Modified-Since"] = ifModifiedSince;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(upstreamUrl, {
      method: "GET",
      headers,
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.status === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: res.headers.get("etag") || "",
          "Last-Modified": res.headers.get("last-modified") || "",
          "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=1800",
          Vary: "Accept-Encoding",
        },
      });
    }

    if (res.status === 404) {
      return NextResponse.json({ error: "Sitemap snapshot not found" }, { status: 404 });
    }

    if (res.ok) {
      const xml = await res.text();
      return new NextResponse(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          ...(res.headers.get("etag") ? { ETag: res.headers.get("etag")! } : {}),
          ...(res.headers.get("last-modified")
            ? { "Last-Modified": res.headers.get("last-modified")! }
            : {}),
          "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=1800",
          "X-Robots-Tag": "noindex",
          Vary: "Accept-Encoding",
        },
      });
    }
  } catch {
    // Fall through if backend unavailable
  }

  if (cleanName === "static.xml") {
    return new NextResponse(buildEmergencyStaticXml(), {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=30, s-maxage=30",
        "X-Robots-Tag": "noindex",
        Vary: "Accept-Encoding",
      },
    });
  }

  return NextResponse.json({ error: "Sitemap temporarily unavailable" }, { status: 503 });
}
