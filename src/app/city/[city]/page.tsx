import { Metadata } from "next";
import CityHubView from "@/components/directory/CityHubView";
import { constructMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { fetchCityDirectory } from "@/lib/api";

export const revalidate = 60;

function formatCityName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const displayName = formatCityName(city);
  const live = await fetchCityDirectory(city);
  const isEmpty = !live || live.totalCount === 0;
  return constructMetadata({
    title: `Best Coaching Institutes in ${displayName} — Fees, Map & Reviews`,
    description: `Compare verified local coaching centers in ${displayName}, check monthly tuition fees, JEE/NEET & Board batches, and find institutes near your pincode.`,
    canonical: `${siteConfig.url}/coachings-in-${city}`,
    noIndex: isEmpty,
  });
}

export default async function CityDirectoryPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const live = await fetchCityDirectory(city);
  const displayName = formatCityName(city);

  const detail = live || {
    citySlug: city,
    city: displayName,
    state: city.includes("teghra") || city.includes("patna") || city.includes("begusarai") ? "Bihar" : "India",
    category: null,
    totalCount: 0,
    verifiedCount: 0,
    avgMonthlyFee: 0,
    pincodes: [],
    topSubjects: [],
    coachings: [],
  };

  return <CityHubView detail={detail} />;
}
