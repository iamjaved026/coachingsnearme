import { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CoachingGallery from "@/components/coaching/CoachingGallery";
import CoachingInteractiveActions, {
  MobileBottomActionBar,
} from "@/components/coaching/CoachingInteractiveActions";
import {
  CoachingCompareFloatingBar,
  CoachingUtilityBar,
  CompareInstituteSummary,
  CompareItemButton,
  ExpandableAboutText,
  HeroGalleryButton,
  OpenTrustActionButton,
} from "@/components/coaching/CoachingHeroControls";
import {
  ChevronRightIcon,
  DirectionsIcon,
  PinIcon,
  StarIcon,
  VerifiedIcon,
} from "@/components/coaching/CoachingProfileIcons";
import { constructMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { CoachingGalleryItem, fetchCoachingProfile, fetchCoachingSeoStatus } from "@/lib/api";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [coaching, seoStatus] = await Promise.all([
    fetchCoachingProfile(slug),
    fetchCoachingSeoStatus(slug),
  ]);
  if (!coaching) {
    return constructMetadata({ title: "Coaching Not Found", noIndex: true });
  }

  const city = coaching.city || coaching.location.split(",")[0]?.trim() || "India";
  const finalSlug = coaching.canonicalSlug || coaching.slug || coaching.id;
  const canonical = `${siteConfig.url}/coaching/${finalSlug}`;
  const subjectsStr = coaching.subjects.slice(0, 4).join(", ");
  const ogPrimaryImage =
    coaching.bannerUrl ||
    coaching.imageUrl ||
    `${siteConfig.url}/coaching/${finalSlug}/opengraph-image`;

  return constructMetadata({
    title: `${coaching.name} in ${city} — Fees, Batches, Address & Reviews`,
    description:
      coaching.description ||
      `${coaching.name} in ${coaching.location}. Explore courses (${subjectsStr}), monthly fees, timings & student reviews on CoachingsNearMe.`,
    canonical,
    noIndex: Boolean(seoStatus?.seoNoindex),
    image: ogPrimaryImage,
    keywords: [
      coaching.name,
      `${coaching.name} ${city}`,
      `${coaching.name} fees`,
      `coachings in ${city}`,
      ...coaching.subjects,
    ],
  });
}

function formatUpdatedMonth(iso?: string): string {
  if (!iso) return "Updated 2026";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Updated 2026";
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export default async function CoachingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const coaching = await fetchCoachingProfile(slug);

  if (!coaching) {
    const seoStatus = await fetchCoachingSeoStatus(slug);
    if (seoStatus?.action === "redirect" && seoStatus.canonicalSlug) {
      permanentRedirect(`/coaching/${seoStatus.canonicalSlug}`);
    }
    notFound();
  }

  // Canonical SEO 308 Permanent Redirect from legacy UUID links
  if (coaching.canonicalSlug && slug !== coaching.canonicalSlug) {
    permanentRedirect(`/coaching/${coaching.canonicalSlug}`);
  }

  const cityName = coaching.city || coaching.location.split(",")[0]?.trim() || "India";
  const citySlug = cityName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const finalSlug = coaching.canonicalSlug || coaching.slug || coaching.id;
  const canonicalUrl = `${siteConfig.url}/coaching/${finalSlug}`;
  const deepLinkAppUrl = `coachingsnearme://coaching/${coaching.id}`;
  const directionsUrl =
    coaching.latitude && coaching.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${coaching.latitude},${coaching.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${coaching.name} ${coaching.location}`
        )}`;

  // Build unified deduplicated photo list (banner first, then gallery, keeping fallback OG clean)
  const rawGallery: CoachingGalleryItem[] = coaching.gallery || [];
  const mergedGalleryMap = new Map<string, CoachingGalleryItem>();
  if (coaching.bannerUrl) {
    mergedGalleryMap.set(coaching.bannerUrl, {
      id: "hero-banner",
      url: coaching.bannerUrl,
      category: "banner",
      caption: `${coaching.name} Campus in ${cityName}`,
    });
  }
  for (const g of rawGallery) {
    if (g.url && !mergedGalleryMap.has(g.url)) {
      mergedGalleryMap.set(g.url, g);
    }
  }
  if (coaching.logoUrl && !mergedGalleryMap.has(coaching.logoUrl)) {
    mergedGalleryMap.set(coaching.logoUrl, {
      id: "hero-logo",
      url: coaching.logoUrl,
      category: "logo",
      caption: `${coaching.name} Official Logo`,
    });
  }
  const galleryList = Array.from(mergedGalleryMap.values());
  const heroCoverUrl = coaching.bannerUrl || coaching.imageUrl || galleryList[0]?.url;

  const schemaImageUrls = Array.from(
    new Set(
      [
        coaching.bannerUrl,
        coaching.imageUrl,
        coaching.logoUrl,
        ...galleryList.map((g) => g.url),
        `${siteConfig.url}/coaching/${finalSlug}/opengraph-image`,
      ].filter((u): u is string => Boolean(u))
    )
  );

  const feeLabel = coaching.monthlyFee
    ? `₹${coaching.monthlyFee.toLocaleString("en-IN")}/month`
    : "Fee on inquiry";
  const primaryMode =
    coaching.teachingModes && coaching.teachingModes.length > 0
      ? coaching.teachingModes.join(" · ")
      : "Offline Classroom";
  const scheduleLabel = coaching.schedule || "Mon–Sat · Morning & Evening";
  const updatedLabel = formatUpdatedMonth(coaching.updatedAt);

  const compareSummary: CompareInstituteSummary = {
    id: coaching.id,
    slug: finalSlug,
    name: coaching.name,
    city: cityName,
    feeLabel: coaching.monthlyFee
      ? `₹${coaching.monthlyFee.toLocaleString("en-IN")}/mo`
      : "On inquiry",
    rating: coaching.rating.toFixed(1),
    mode: primaryMode,
  };

  const nearbyCompareItems = (coaching.nearbyCoachings || []).map((n) => ({
    item: n,
    compare: {
      id: n.id,
      slug: n.canonicalSlug || n.slug || n.id,
      name: n.name,
      city: n.city || cityName,
      feeLabel: n.monthlyFee ? `₹${n.monthlyFee.toLocaleString("en-IN")}/mo` : "Fee on inquiry",
      rating: n.rating.toFixed(1),
    } satisfies CompareInstituteSummary,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${canonicalUrl}#org`,
        name: coaching.name,
        description: coaching.description,
        url: canonicalUrl,
        ...(coaching.logoUrl ? { logo: coaching.logoUrl } : {}),
        image: schemaImageUrls,
        telephone: coaching.phone || undefined,
        email: coaching.email || undefined,
        foundingDate: coaching.establishedYear ? String(coaching.establishedYear) : undefined,
        knowsLanguage:
          coaching.languages && coaching.languages.length > 0 ? coaching.languages : undefined,
        amenityFeature:
          coaching.amenities && coaching.amenities.length > 0
            ? coaching.amenities.map((name) => ({
                "@type": "LocationFeatureSpecification",
                name,
                value: true,
              }))
            : undefined,
        priceRange: coaching.monthlyFee ? `₹${coaching.monthlyFee}/month` : undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: coaching.fullAddress || coaching.location,
          addressLocality: cityName,
          addressRegion: coaching.state || "Bihar",
          postalCode: coaching.postalCode || undefined,
          addressCountry: "IN",
        },
        ...(coaching.latitude && coaching.longitude
          ? {
              geo: {
                "@type": "GeoCoordinates",
                latitude: coaching.latitude,
                longitude: coaching.longitude,
              },
            }
          : {}),
        ...(coaching.reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: coaching.rating.toFixed(1),
                reviewCount: coaching.reviewCount,
                bestRating: "5",
                worstRating: "1",
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "Map Directory",
            item: `${siteConfig.url}/map`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `Coachings in ${cityName}`,
            item: `${siteConfig.url}/coachings-in-${citySlug}`,
          },
          { "@type": "ListItem", position: 4, name: coaching.name, item: canonicalUrl },
        ],
      },
      ...(coaching.batches || []).slice(0, 10).map((batch) => ({
        "@type": "Course",
        name: batch.name,
        description: [batch.course, batch.subject, batch.schedule, batch.time_range]
          .filter(Boolean)
          .join(" • "),
        provider: {
          "@id": `${canonicalUrl}#org`,
        },
        ...(batch.fee && batch.fee > 0
          ? {
              offers: {
                "@type": "Offer",
                price: batch.fee,
                priceCurrency: "INR",
                availability: "https://schema.org/InStock",
              },
            }
          : {}),
      })),
    ],
  };

  const initial = coaching.name.charAt(0).toUpperCase() || "C";
  const allTopics = Array.from(
    new Set([...(coaching.subjects || []), ...(coaching.examCategories || [])].filter(Boolean))
  );
  const scoreMetrics = [
    { label: "Teaching Quality", score: coaching.teachingQuality },
    { label: "Concept Clarity", score: coaching.conceptClarity },
    { label: "Campus Infrastructure", score: coaching.infrastructure },
    { label: "Fee Value for Money", score: coaching.valueForMoney },
  ];

  const nearbyPin1 = coaching.nearbyCoachings?.[0];
  const nearbyPin2 = coaching.nearbyCoachings?.[1];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="font-cnm-body min-h-screen pt-16 sm:pt-[72px] pb-24 lg:pb-16 bg-[#F8FAFC] text-[#0B1C30]">
        {/* Smart Android App Handoff Strip */}
        <div className="bg-[#00142F] text-white border-b border-[#0F294A]">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded bg-[#1D4ED8] text-[10px] font-bold uppercase tracking-wider shrink-0">
                Android App
              </span>
              <span className="text-[#D5E3FF] truncate">
                Have CoachingsNearMe installed? Open {coaching.name} directly in your app.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={deepLinkAppUrl}
                className="font-semibold text-[#B0C8F1] hover:text-white underline underline-offset-2 whitespace-nowrap"
              >
                Open in App &rarr;
              </a>
              <Link
                href="/early-access"
                className="px-2.5 py-1 rounded bg-[#0F294A] hover:bg-[#1D4ED8] text-white font-semibold transition-colors whitespace-nowrap"
              >
                Get Early Access
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 lg:py-6 flex flex-col gap-5 lg:gap-6">
          {/* Breadcrumb & Utility Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#475569] min-w-0 flex-wrap">
              <Link href="/" className="hidden sm:inline hover:text-[#00142F]">
                Home
              </Link>
              <ChevronRightIcon className="hidden sm:inline w-3.5 h-3.5 text-[#64748B]" />
              <Link href="/map" className="hidden sm:inline hover:text-[#00142F]">
                Map Directory
              </Link>
              <ChevronRightIcon className="hidden sm:inline w-3.5 h-3.5 text-[#64748B]" />
              <Link href={`/coachings-in-${citySlug}`} className="hover:text-[#00142F] whitespace-nowrap">
                Coachings in {cityName}
              </Link>
              <ChevronRightIcon className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <span className="font-semibold text-[#00142F] truncate">{coaching.name}</span>
            </nav>

            <CoachingUtilityBar coaching={compareSummary} canonicalUrl={canonicalUrl} />
          </div>

          {/* Editorial Hero & Institute Identity Section (Single Semantic H1) */}
          <section className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Identity Column */}
              <div className="w-full lg:col-span-7 flex flex-col gap-4">
                {/* Status & Rating Chips */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-semibold ${
                      coaching.isVerified
                        ? "bg-[#DCFCE7] text-[#14532D]"
                        : "bg-[#DBEAFE] text-[#1E3A8A]"
                    }`}
                  >
                    <VerifiedIcon className="w-3.5 h-3.5" />
                    <span>{coaching.isVerified ? "Field Verified Institute" : "Listed in Directory"}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FEF3C7] text-[#78350F] text-[12px] font-semibold tabular-nums">
                    <StarIcon className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>
                      {coaching.rating.toFixed(1)} (
                      {coaching.reviewCount > 0
                        ? `${coaching.reviewCount} reviews`
                        : "0 written reviews"}
                      )
                    </span>
                  </span>

                  <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#F1F5F9] text-[#475569] text-[12px] font-semibold">
                    {primaryMode}
                  </span>
                </div>

                {/* Logo + Display Heading + Address */}
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border border-[#CBD5E1] bg-[#F1F5F9] overflow-hidden flex items-center justify-center shrink-0 mt-0.5">
                    {coaching.logoUrl ? (
                      <img
                        src={coaching.logoUrl}
                        alt={`${coaching.name} Logo`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-cnm-display text-2xl text-[#00142F]">{initial}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                    <h1 className="font-cnm-display text-[28px] sm:text-[34px] lg:text-[36px] leading-[1.15] tracking-[-0.015em] text-[#00142F] text-balance">
                      {coaching.name}
                    </h1>
                    <p className="font-cnm-body text-[14.5px] sm:text-[15.5px] text-[#475569] flex items-start gap-1.5">
                      <PinIcon className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1" />
                      <span>
                        {coaching.fullAddress || coaching.location}
                        {coaching.postalCode ? (
                          <>
                            {" "}
                            — PIN{" "}
                            <span className="font-cnm-mono text-[13px] font-medium text-[#00142F]">
                              {coaching.postalCode}
                            </span>
                          </>
                        ) : null}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Quick Snapshot Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#CBD5E1]">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
                      Starting Fee
                    </span>
                    <span className="text-[15px] font-semibold text-[#1D4ED8] tabular-nums">
                      {feeLabel}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
                      Academic Focus
                    </span>
                    <span className="text-[15px] font-semibold text-[#00142F] truncate">
                      {coaching.stream || coaching.subjects[0] || "Foundation"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
                      Boards &amp; Exam
                    </span>
                    <span className="text-[15px] font-semibold text-[#00142F] truncate">
                      {coaching.board || coaching.examCategories?.[0] || "Boards & Competitive"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#475569]">
                      Schedule
                    </span>
                    <span className="text-[15px] font-semibold text-[#00142F] truncate">
                      {coaching.schedule || "Mon–Sat"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Featured Cover Photo */}
              <div className="w-full lg:col-span-5">
                <div className="relative rounded-xl overflow-hidden border border-[#CBD5E1] bg-[#0F294A] aspect-[16/10]">
                  {heroCoverUrl ? (
                    <img
                      src={heroCoverUrl}
                      alt={`${coaching.name} campus in ${cityName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[#0F294A] text-[#D5E3FF]">
                      <span className="font-cnm-display text-3xl text-white mb-1">{initial}</span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#B0C8F1]">
                        {coaching.name} · {cityName}
                      </span>
                    </div>
                  )}
                  <HeroGalleryButton count={galleryList.length} />
                </div>
              </div>
            </div>
          </section>

          {/* Horizontal Section Jump Navigation */}
          <nav
            aria-label="Institute sections"
            className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#CBD5E1]"
          >
            <a
              href="#overview"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#1D4ED8] border-b-2 border-[#1D4ED8] whitespace-nowrap"
            >
              Overview
            </a>
            <a
              href="#courses"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
            >
              Courses &amp; Subjects
            </a>
            <a
              href="#batches"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
            >
              Batches &amp; Fees
            </a>
            {galleryList.length > 0 && (
              <a
                href="#gallery"
                className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
              >
                Gallery ({galleryList.length})
              </a>
            )}
            <a
              href="#facilities"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
            >
              Facilities
            </a>
            <a
              href="#reviews"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
            >
              Community Score
            </a>
            <a
              href="#location"
              className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
            >
              Location
            </a>
            {nearbyCompareItems.length > 0 && (
              <a
                href="#nearby"
                className="px-3 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#00142F] whitespace-nowrap"
              >
                Nearby ({nearbyCompareItems.length})
              </a>
            )}
          </nav>

          {/* 12-Column Editorial Split: 8-col Main Narrative + 4-col Sticky Action Rail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* 1. About Institute */}
              <section
                id="overview"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-3.5"
              >
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                    About {coaching.name}
                  </h2>
                  {coaching.teacherName && (
                    <span className="text-[12px] font-semibold text-[#475569]">
                      Lead Faculty: {coaching.teacherName}
                    </span>
                  )}
                </header>

                <ExpandableAboutText
                  text={coaching.description}
                  fallback={`${coaching.name} offers structured classroom coaching in ${cityName} with concept-first instruction, regular practice tests, and dedicated faculty guidance.`}
                />
              </section>

              {/* 2. Courses, Subjects & Academic Focus */}
              <section
                id="courses"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-4"
              >
                <header className="flex flex-col gap-1">
                  <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                    Courses, Subjects &amp; Academic Focus
                  </h2>
                  <p className="text-[13.5px] text-[#475569]">
                    Structured academic programs and exam tracks listed for {cityName}.
                  </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3.5 border-t border-[#CBD5E1]">
                  <div className="flex flex-col gap-2">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#475569]">
                      Subjects Offered
                    </span>
                    <ul className="flex flex-col gap-1.5 text-[14px] text-[#0B1C30]">
                      {(coaching.subjects.length > 0 ? coaching.subjects : ["General Coaching"])
                        .slice(0, 8)
                        .map((subj) => (
                          <li key={subj} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] shrink-0" />
                            <span>{subj}</span>
                          </li>
                        ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#475569]">
                      Boards &amp; Exam Focus
                    </span>
                    <ul className="flex flex-col gap-1.5 text-[14px] text-[#0B1C30]">
                      {[
                        ...(coaching.board ? [coaching.board] : []),
                        ...(coaching.examCategories || []),
                      ]
                        .filter((v, i, a) => Boolean(v) && a.indexOf(v) === i)
                        .slice(0, 6)
                        .map((b) => (
                          <li key={b} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00142F] shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      {!coaching.board && (!coaching.examCategories || coaching.examCategories.length === 0) && (
                        <li className="flex items-center gap-2 text-[#475569]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] shrink-0" />
                          <span>School &amp; Competitive Track</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#475569]">
                      Mode &amp; Medium
                    </span>
                    <ul className="flex flex-col gap-1.5 text-[14px] text-[#0B1C30]">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0" />
                        <span>{primaryMode}</span>
                      </li>
                      {coaching.establishedYear && (
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0" />
                          <span>Est. {coaching.establishedYear}</span>
                        </li>
                      )}
                      {coaching.languages && coaching.languages.length > 0 && (
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0" />
                          <span>Medium: {coaching.languages.join(", ")}</span>
                        </li>
                      )}
                      {allTopics.length > 0 && (
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0" />
                          <span>{coaching.stream || "Structured Classroom"}</span>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 3. Batches & Fee Structure */}
              <section
                id="batches"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-4"
              >
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                      Batches &amp; Fee Structure
                    </h2>
                    <p className="text-[13.5px] text-[#475569]">
                      Transparent batch schedules and estimated monthly fee.
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#F1F5F9] text-[#0B1C30] border border-[#CBD5E1] text-[12px] font-semibold tabular-nums">
                    {coaching.batches?.length || 1} Active{" "}
                    {(coaching.batches?.length || 1) === 1 ? "Schedule" : "Schedules"}
                  </span>
                </header>

                {/* Desktop Table View */}
                <div className="hidden sm:block w-full border border-[#CBD5E1] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F1F5F9] border-b border-[#CBD5E1] text-[11.5px] font-semibold uppercase tracking-wider text-[#475569]">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Batch &amp; Focus
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Schedule
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Lead Faculty
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Avg. Fee
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#CBD5E1] text-[14px]">
                      {coaching.batches && coaching.batches.length > 0 ? (
                        coaching.batches.map((b) => (
                          <tr key={b.id} className="hover:bg-[#F8FAFC] transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-[#00142F]">{b.name}</div>
                              <div className="text-[12.5px] text-[#475569]">
                                {[b.subject || "General", b.mode || "Offline"].join(" · ")}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="text-[#0B1C30]">{b.schedule || "Mon–Sat"}</div>
                              <div className="text-[12px] text-[#475569]">
                                {b.time_range || "Morning / Evening"}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-[#0B1C30]">
                              {b.teacher || coaching.teacherName || "Faculty Team"}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <span className="font-semibold text-[#1D4ED8] tabular-nums">
                                {b.fee
                                  ? `₹${Number(b.fee).toLocaleString("en-IN")}/mo`
                                  : feeLabel}
                              </span>
                              {b.seats_left != null && (
                                <div className="text-[11px] font-semibold text-[#B45309] mt-0.5">
                                  {b.seats_left} seats left
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-[#00142F]">
                              {coaching.stream || "Foundation"} &amp; Classroom Batches
                            </div>
                            <div className="text-[12.5px] text-[#475569]">
                              {primaryMode}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="text-[#0B1C30]">{scheduleLabel}</div>
                            <div className="text-[12px] text-[#475569]">Contact for slots</div>
                          </td>
                          <td className="px-4 py-3.5 text-[#0B1C30]">
                            {coaching.teacherName || "Faculty Team"}
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-[#1D4ED8] tabular-nums">
                            {coaching.monthlyFee
                              ? `₹${coaching.monthlyFee.toLocaleString("en-IN")}/mo avg`
                              : "Fee on inquiry"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Batch Cards */}
                <div className="flex flex-col gap-2.5 sm:hidden">
                  {coaching.batches && coaching.batches.length > 0 ? (
                    coaching.batches.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-3.5 flex flex-col gap-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-[14.5px] text-[#00142F]">{b.name}</h3>
                            <span className="text-[12.5px] text-[#475569]">
                              Faculty: {b.teacher || coaching.teacherName || "Faculty Team"}
                            </span>
                          </div>
                          <span className="text-[13px] font-semibold text-[#1D4ED8] tabular-nums shrink-0">
                            {b.fee ? `₹${Number(b.fee).toLocaleString("en-IN")}/mo` : feeLabel}
                          </span>
                        </div>
                        <div className="pt-1.5 border-t border-[#CBD5E1] text-[12px] text-[#475569] flex items-center justify-between">
                          <span>
                            {b.schedule || "Mon–Sat"} · {b.time_range || b.mode || "Offline"}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-3.5 flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-[14.5px] text-[#00142F]">
                            {coaching.stream || "Foundation"} &amp; Classroom Batches
                          </h3>
                          <span className="text-[12.5px] text-[#475569]">
                            Faculty: {coaching.teacherName || "Faculty Team"}
                          </span>
                        </div>
                        <span className="text-[13px] font-semibold text-[#1D4ED8] tabular-nums shrink-0">
                          {coaching.monthlyFee
                            ? `₹${coaching.monthlyFee.toLocaleString("en-IN")}/mo avg`
                            : "On inquiry"}
                        </span>
                      </div>
                      <div className="pt-1.5 border-t border-[#CBD5E1] text-[12px] text-[#475569]">
                        {scheduleLabel} · {primaryMode}
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-[12px] text-[#475569]">
                  {coaching.monthlyFee
                    ? `Note: Indicative starting fee is ₹${coaching.monthlyFee.toLocaleString("en-IN")}/month. Contact the institute directly to confirm exact batch slots.`
                    : "Note: Exact monthly fee varies by class & batch. Call or message the institute directly for current fee structure."}
                </p>
              </section>

              {/* 4. Campus & Classroom Gallery */}
              <CoachingGallery coachingName={coaching.name} items={galleryList} />

              {/* 5. Campus & Facilities (Honest Empty State Supported) */}
              <section
                id="facilities"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col gap-1 max-w-xl">
                    <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                      Campus &amp; Facilities
                    </h2>
                    {!(
                      (coaching.amenities && coaching.amenities.length > 0) ||
                      coaching.landmark ||
                      (coaching.languages && coaching.languages.length > 0)
                    ) && (
                      <p className="text-[13.5px] text-[#475569]">
                        Facility details (seating, library, drinking water, Wi-Fi, or parking) have not been listed by this institute yet.
                      </p>
                    )}
                  </div>

                  <OpenTrustActionButton
                    mode="report"
                    label="Suggest facility details"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD5E1] text-[#00142F] hover:bg-[#F1F5F9] text-[12px] font-semibold transition-colors cursor-pointer"
                  />
                </div>

                {(coaching.landmark || (coaching.amenities && coaching.amenities.length > 0)) && (
                  <div className="space-y-3 pt-2 border-t border-[#CBD5E1]">
                    {coaching.landmark && (
                      <p className="text-[13.5px] text-[#475569]">
                        <span className="font-semibold text-[#00142F]">Nearest Landmark:</span>{" "}
                        {coaching.landmark}
                      </p>
                    )}
                    {coaching.amenities && coaching.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {coaching.amenities.map((am) => (
                          <span
                            key={am}
                            className="px-3 py-1 rounded bg-[#DCFCE7] text-[#14532D] text-[12px] font-semibold"
                          >
                            ✓ {am}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* 6. Reviews & Community Score */}
              <section
                id="reviews"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-5"
              >
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                      Reviews &amp; Community Score
                    </h2>
                    <p className="text-[13.5px] text-[#475569]">
                      Category breakdown from student and parent feedback.
                    </p>
                  </div>
                  <OpenTrustActionButton
                    mode="review"
                    label="Write a Review"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#0F294A] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  />
                </header>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center pt-3 border-t border-[#CBD5E1]">
                  <div className="md:col-span-4 flex flex-col items-start gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-cnm-display text-[36px] leading-none text-[#00142F] tabular-nums">
                        {coaching.rating.toFixed(1)}
                      </span>
                      <span className="text-sm text-[#475569]">/ 5</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-[#D97706] my-1">
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <StarIcon
                          key={starIdx}
                          className={`w-5 h-5 ${
                            starIdx <= Math.round(coaching.rating)
                              ? "text-[#D97706]"
                              : "text-[#CBD5E1]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[12px] font-semibold text-[#475569]">
                      {coaching.reviewCount > 0
                        ? `Based on ${coaching.reviewCount} ratings`
                        : "0 written student reviews yet"}
                    </span>
                  </div>

                  <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {scoreMetrics.map((m) => (
                      <div key={m.label} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[12.5px] font-semibold">
                          <span className="text-[#0B1C30]">{m.label}</span>
                          <span className="text-[#00142F] tabular-nums">{m.score.toFixed(1)} / 5</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full"
                            style={{ width: `${Math.min(100, (m.score / 5) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {coaching.reviewCount === 0 && (
                  <div className="rounded-lg bg-[#F1F5F9] border border-[#CBD5E1] p-3.5 text-[13px] text-[#475569]">
                    No written student reviews have been published yet. Be the first student or parent to share verified feedback.
                  </div>
                )}
              </section>

              {/* 7. Location & Directions */}
              <section
                id="location"
                className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-4"
              >
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F]">
                      Location &amp; Directions
                    </h2>
                    <p className="text-[13.5px] text-[#475569]">
                      {coaching.fullAddress || coaching.location}
                      {coaching.postalCode ? (
                        <>
                          {" "}
                          — PIN{" "}
                          <span className="font-cnm-mono text-[12.5px] font-medium text-[#00142F]">
                            {coaching.postalCode}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={
                        coaching.postalCode
                          ? `/map?pincode=${coaching.postalCode}`
                          : `/map?city=${encodeURIComponent(cityName)}`
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#00142F] text-[12.5px] font-semibold transition-colors"
                    >
                      <PinIcon className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>Pincode Map</span>
                    </Link>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00142F] hover:bg-[#0F294A] text-white text-[12.5px] font-semibold transition-colors"
                    >
                      <DirectionsIcon className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                    </a>
                  </div>
                </header>

                {/* Crisp Editorial Neighborhood Map Schematic */}
                <div className="relative rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] h-56 sm:h-64 overflow-hidden">
                  <svg
                    viewBox="0 0 800 260"
                    className="w-full h-full"
                    role="img"
                    aria-label={`Neighborhood map preview for ${coaching.name} in ${cityName}`}
                  >
                    <rect width="800" height="260" fill="#F1F5F9" />
                    <path d="M0 95 L800 115" stroke="#CBD5E1" strokeWidth="8" fill="none" />
                    <path d="M0 192 L800 176" stroke="#E2E8F0" strokeWidth="5" fill="none" />
                    <path d="M220 0 L245 260" stroke="#CBD5E1" strokeWidth="6" fill="none" />
                    <path d="M540 0 L515 260" stroke="#E2E8F0" strokeWidth="5" fill="none" />
                    <rect
                      x="58"
                      y="122"
                      width="124"
                      height="52"
                      rx="8"
                      fill="#DBEAFE"
                      stroke="#93C5FD"
                      strokeWidth="1.5"
                    />
                    <text
                      x="120"
                      y="152"
                      textAnchor="middle"
                      fill="#1E3A8A"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {cityName.slice(0, 18)}
                    </text>

                    {nearbyPin1 && (
                      <>
                        <circle cx="510" cy="108" r="6" fill="#64748B" />
                        <text x="510" y="94" textAnchor="middle" fill="#475569" fontSize="10">
                          {nearbyPin1.name.slice(0, 22)} ({nearbyPin1.distanceKm} km)
                        </text>
                      </>
                    )}
                    {nearbyPin2 && (
                      <>
                        <circle cx="645" cy="148" r="6" fill="#64748B" />
                        <text x="645" y="168" textAnchor="middle" fill="#475569" fontSize="10">
                          {nearbyPin2.name.slice(0, 22)} ({nearbyPin2.distanceKm} km)
                        </text>
                      </>
                    )}

                    <circle cx="340" cy="105" r="18" fill="#DBEAFE" />
                    <circle cx="340" cy="105" r="9" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2.5" />
                    <rect x="236" y="52" width="208" height="28" rx="6" fill="#0F294A" />
                    <text
                      x="340"
                      y="70"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11.5"
                      fontWeight="600"
                    >
                      {coaching.name.slice(0, 28)}
                    </text>
                  </svg>
                </div>
              </section>
            </div>

            {/* Right Sticky Quick-Action & Trust Rail */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <CoachingInteractiveActions
                coachingId={coaching.id}
                coachingName={coaching.name}
                canonicalUrl={canonicalUrl}
                isVerified={coaching.isVerified}
                city={cityName}
                phone={coaching.phone}
                whatsapp={coaching.whatsapp}
                directionsUrl={directionsUrl}
                feeLabel={feeLabel}
                modeLabel={primaryMode}
                scheduleLabel={coaching.schedule || "Mon–Sat"}
                updatedLabel={updatedLabel}
              />
            </aside>
          </div>

          {/* Nearby Coaching Institutes */}
          {nearbyCompareItems.length > 0 && (
            <section id="nearby" className="pt-6 border-t border-[#CBD5E1] flex flex-col gap-4">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-cnm-display text-[22px] sm:text-[24px] text-[#00142F]">
                    Coachings Near {cityName} (Within 35 km)
                  </h2>
                  <p className="text-[13.5px] text-[#475569]">
                    Compare fees, distance, and community scores nearby.
                  </p>
                </div>
                <Link
                  href={`/coachings-in-${citySlug}`}
                  className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#1D4ED8] hover:text-[#0F294A]"
                >
                  <span>View all in {cityName}</span>
                  <span>&rarr;</span>
                </Link>
              </header>

              <div className="flex gap-3 overflow-x-auto pb-2 snap-x sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:pb-0">
                {nearbyCompareItems.map(({ item: near, compare }) => (
                  <article
                    key={near.id}
                    className="snap-start shrink-0 w-64 sm:w-auto bg-white border border-[#CBD5E1] hover:border-[#1D4ED8] rounded-xl p-4 flex flex-col justify-between gap-3.5 transition-colors"
                  >
                    <Link
                      href={`/coaching/${encodeURIComponent(near.canonicalSlug || near.slug || near.id)}`}
                      className="flex flex-col gap-1 group"
                    >
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B45309] tabular-nums">
                          <StarIcon className="w-3.5 h-3.5 text-[#D97706]" />
                          {near.rating.toFixed(1)}
                        </span>
                        <span className="text-[11px] font-medium text-[#475569] tabular-nums">
                          {near.distanceKm} km away
                        </span>
                      </div>
                      <h3 className="font-semibold text-[15px] text-[#00142F] group-hover:text-[#1D4ED8] line-clamp-1">
                        {near.name}
                      </h3>
                      <p className="text-[13px] text-[#475569] line-clamp-1">{near.location}</p>
                    </Link>

                    <div className="pt-2.5 border-t border-[#CBD5E1] flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[#1D4ED8] tabular-nums">
                        {compare.feeLabel}
                      </span>
                      <CompareItemButton item={compare} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <CoachingCompareFloatingBar />
      <MobileBottomActionBar
        phone={coaching.phone}
        whatsapp={coaching.whatsapp}
        coachingName={coaching.name}
        city={cityName}
        directionsUrl={directionsUrl}
      />

      <Footer />
    </>
  );
}
