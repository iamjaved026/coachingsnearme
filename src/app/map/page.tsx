import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import MapExplorerClient from "@/components/map/MapExplorerClient";
import { constructMetadata } from "@/config/seo";
import { fetchMapDirectory } from "@/lib/api";

export const metadata: Metadata = constructMetadata({
  title: "Interactive Coaching Map & Pincode Search",
  description:
    "Search local coaching centers across India by 6-digit pincode, view live coordinates on our interactive neighborhood map, compare tuition fees, or add a missing coaching institute.",
  canonical: "https://coachingsnearme.in/map",
});

export const dynamic = "force-dynamic";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const pincode = typeof sp.pincode === "string" ? sp.pincode : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const city = typeof sp.city === "string" ? sp.city : "";
  const action = typeof sp.action === "string" ? sp.action : "";

  const liveData = await fetchMapDirectory({ pincode, q, city, limit: 120 });

  const initialData = liveData || {
    center: {
      latitude: 25.4754,
      longitude: 85.9445,
      zoom: 12.8,
      pincode: pincode || undefined,
      city: "Teghra, Begusarai",
      district: "Begusarai",
      state: "Bihar",
    },
    total: 0,
    items: [],
  };

  return (
    <main className="min-h-screen bg-slate-50 overflow-hidden">
      <Navbar />
      <MapExplorerClient
        initialData={initialData}
        initialPincode={pincode}
        initialQuery={q}
        autoOpenSuggest={action === "suggest"}
      />
    </main>
  );
}
