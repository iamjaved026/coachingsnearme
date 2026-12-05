import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

function buildEmergencyIndexXml(): string {
  const origin = siteConfig.url.replace(/\/+$/, "");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    "  <sitemap>",
    `    <loc>${origin}/sitemaps/static.xml</loc>`,
    "    <lastmod>2026-12-05T00:00:00.000Z</lastmod>",
    "  </sitemap>",
    "</sitemapindex>",
  ].join("\n");
}

export async function GET(request: NextRequest) {
  const upstreamUrl = `${getApiBaseUrl()}/v1/seo/sitemaps/index.xml`;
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
          "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
          Vary: "Accept-Encoding",
        },
      });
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
          "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
          "X-Robots-Tag": "noindex",
          Vary: "Accept-Encoding",
        },
      });
    }
  } catch {
    // Fall through to safe emergency static index
  }

  return new NextResponse(buildEmergencyIndexXml(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=30, s-maxage=30",
      "X-Robots-Tag": "noindex",
      Vary: "Accept-Encoding",
    },
  });
}
