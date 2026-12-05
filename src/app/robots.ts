import { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/_next/static/",
          "/_next/image",
          "/sitemap.xml",
          "/sitemaps/",
          "/.well-known/assetlinks.json",
        ],
        disallow: [
          "/api/",
          "/dashboard/",
          "/login/",
          "/register/",
          "/admin/",
          "/_next/data/",
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
