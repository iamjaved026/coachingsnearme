import { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const PUBLIC_ALLOW_PATHS = [
  "/",
  "/_next/static/",
  "/_next/image",
  "/coaching/",
  "/coachings-in-",
  "/map",
  "/about",
  "/contact",
  "/early-access",
  "/sitemap.xml",
  "/sitemaps/",
  "/llms.txt",
  "/llms-full.txt",
  "/.well-known/assetlinks.json",
];

const PRIVATE_DISALLOW_PATHS = [
  "/api/",
  "/dashboard/",
  "/login/",
  "/register/",
  "/admin/",
  "/_next/data/",
];

const SEARCH_AND_AI_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "DuckDuckBot",
  "YandexBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...SEARCH_AND_AI_BOTS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      })),
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW_PATHS,
        disallow: PRIVATE_DISALLOW_PATHS,
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
