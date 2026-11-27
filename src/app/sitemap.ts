import { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { fetchDirectoryCities, fetchSitemapSlugs } from "@/lib/api";

export const revalidate = 300;

const EXAM_CATEGORIES = ["jee-main", "neet", "cbse-tuitions", "foundation", "board-exams"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${siteConfig.url}/map`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${siteConfig.url}/early-access`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteConfig.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteConfig.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  // Fetch dynamic city hubs and coaching profiles cleanly with offline fallback
  const [liveCities, liveSlugs] = await Promise.all([
    fetchDirectoryCities(),
    fetchSitemapSlugs(),
  ]);

  const citySlugSet = new Set<string>(siteConfig.directoryCities.map((c) => c.slug));
  for (const c of liveCities) {
    if (c.slug) citySlugSet.add(c.slug);
  }

  const cityRoutes: MetadataRoute.Sitemap = [];
  for (const citySlug of citySlugSet) {
    cityRoutes.push({
      url: `${siteConfig.url}/coachings-in-${citySlug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    });
    for (const cat of EXAM_CATEGORIES) {
      cityRoutes.push({
        url: `${siteConfig.url}/coachings-in-${citySlug}/${cat}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  const coachingRoutes: MetadataRoute.Sitemap = liveSlugs.map((item) => ({
    url: `${siteConfig.url}/coaching/${item.slug || item.id}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...cityRoutes, ...coachingRoutes];
}
