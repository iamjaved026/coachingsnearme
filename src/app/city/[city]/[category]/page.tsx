import { Metadata } from "next";
import CityHubView from "@/components/directory/CityHubView";
import { constructMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { fetchCityDirectory } from "@/lib/api";

export const revalidate = 60;

function formatWord(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}): Promise<Metadata> {
  const { city, category } = await params;
  const cityLabel = formatWord(city);
  const catLabel = formatWord(category);
  const live = await fetchCityDirectory(city, category.replace(/-/g, " "));
  const isEmpty = !live || live.totalCount === 0;
  return constructMetadata({
    title: `Best ${catLabel} Coachings in ${cityLabel} — Fees & Batches`,
    description: `Compare top ${catLabel} coaching institutes in ${cityLabel}, batch schedules, tuition fees, and verified student reviews on CoachingsNearMe.`,
    canonical: `${siteConfig.url}/coachings-in-${city}/${category}`,
    noIndex: isEmpty,
  });
}

export default async function CityCategoryDirectoryPage({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}) {
  const { city, category } = await params;
  const live = await fetchCityDirectory(city, category.replace(/-/g, " "));

  const detail = live || {
    citySlug: city,
    city: formatWord(city),
    state: "India",
    category,
    totalCount: 0,
    verifiedCount: 0,
    avgMonthlyFee: 0,
    pincodes: [],
    topSubjects: [],
    coachings: [],
  };

  return <CityHubView detail={detail} activeCategorySlug={category} />;
}
