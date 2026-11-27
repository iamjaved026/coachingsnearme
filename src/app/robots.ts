import { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/map",
          "/coaching/",
          "/coachings-in-",
          "/early-access",
          "/about",
          "/contact",
          "/.well-known/assetlinks.json",
        ],
        disallow: ["/api/", "/_next/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
