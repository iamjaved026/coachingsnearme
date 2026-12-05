import { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CoachingInteractiveActions from "@/components/coaching/CoachingInteractiveActions";
import CoachingGallery from "@/components/coaching/CoachingGallery";
import { constructMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { fetchCoachingProfile, fetchCoachingSeoStatus } from "@/lib/api";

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

  return constructMetadata({
    title: `${coaching.name} in ${city} — Fees, Batches, Address & Reviews`,
    description:
      coaching.description ||
      `${coaching.name} in ${coaching.location}. Explore courses (${subjectsStr}), monthly fees, timings & student reviews on CoachingsNearMe.`,
    canonical,
    noIndex: Boolean(seoStatus?.seoNoindex),
    image: `${siteConfig.url}/coaching/${finalSlug}/opengraph-image`,
    keywords: [
      coaching.name,
      `${coaching.name} ${city}`,
      `${coaching.name} fees`,
      `coachings in ${city}`,
      ...coaching.subjects,
    ],
  });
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

  // Canonical SEO 308 Permanent Redirect from legacy UUID links (e.g. /coaching/coaching_xxx -> /coaching/seo-slug-xxx)
  if (coaching.canonicalSlug && slug !== coaching.canonicalSlug) {
    permanentRedirect(`/coaching/${coaching.canonicalSlug}`);
  }

  const cityName = coaching.city || coaching.location.split(",")[0]?.trim() || "India";
  const citySlug = cityName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const finalSlug = coaching.canonicalSlug || coaching.slug || coaching.id;
  const canonicalUrl = `${siteConfig.url}/coaching/${finalSlug}`;
  const deepLinkAppUrl = `coachingsnearme://coaching/${coaching.id}`;
  const directionsUrl =
    coaching.latitude && coaching.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${coaching.latitude},${coaching.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${coaching.name} ${coaching.location}`
        )}`;

  const galleryImages = Array.from(
    new Set(
      [
        coaching.bannerUrl,
        coaching.imageUrl,
        coaching.logoUrl,
        ...(coaching.gallery || []).map((g) => g.url),
        `${siteConfig.url}/coaching/${finalSlug}/opengraph-image`,
      ].filter((u): u is string => Boolean(u))
    )
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${canonicalUrl}#org`,
        name: coaching.name,
        description: coaching.description,
        url: canonicalUrl,
        image: galleryImages,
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
        priceRange: coaching.monthlyFee
          ? `₹${coaching.monthlyFee}/month`
          : undefined,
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
      ...((coaching.batches || []).slice(0, 10).map((batch) => ({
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
      }))),
    ],
  };

  const initial = coaching.name.charAt(0).toUpperCase() || "C";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="min-h-screen pt-20 sm:pt-24 pb-20 bg-slate-50">
        {/* Smart App Handoff Strip */}
        <div className="bg-slate-900 text-white border-b border-white/10">
          <div className="section-container py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-primary-600 text-[10px] font-bold uppercase">
                Android App
              </span>
              <span className="text-slate-300">
                Have CoachingsNearMe installed? Open {coaching.name} directly in your app.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={deepLinkAppUrl}
                className="font-bold text-primary-300 hover:text-primary-200 underline whitespace-nowrap"
              >
                Open in Android App &rarr;
              </a>
              <Link
                href="/early-access"
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold whitespace-nowrap"
              >
                Get Early Access
              </Link>
            </div>
          </div>
        </div>

        <div className="section-container pt-6">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-5 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-primary-600">
              Home
            </Link>
            <span>/</span>
            <Link href="/map" className="hover:text-primary-600">
              Map Directory
            </Link>
            <span>/</span>
            <Link href={`/coachings-in-${citySlug}`} className="hover:text-primary-600">
              Coachings in {cityName}
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold truncate">{coaching.name}</span>
          </nav>

          {/* Hero Banner + Identity Header Card */}
          <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm mb-8">
            <div className="relative h-48 sm:h-64 bg-gradient-to-br from-slate-900 via-primary-900 to-slate-800">
              {(coaching.bannerUrl || coaching.imageUrl) && (
                <img
                  src={coaching.bannerUrl || coaching.imageUrl}
                  alt={`${coaching.name} Campus`}
                  className="w-full h-full object-cover opacity-85"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                {coaching.isVerified ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow">
                    ✓ Field Verified Institute
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-white/90 text-slate-800 text-xs font-bold shadow">
                    Listed in Directory
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold shadow">
                  ★ {coaching.rating.toFixed(1)} ({coaching.reviewCount} reviews)
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end gap-5">
                {/* 1:1 Logo Card */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-lg flex-shrink-0">
                  <div className="w-full h-full rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                    {coaching.logoUrl ? (
                      <img
                        src={coaching.logoUrl}
                        alt={`${coaching.name} Logo`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display font-extrabold text-3xl text-primary-700">
                        {initial}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                    {coaching.name}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    📍 {coaching.fullAddress || coaching.location}
                    {coaching.postalCode ? ` — PIN ${coaching.postalCode}` : ""}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
                    {coaching.monthlyFee && (
                      <span className="px-3 py-1 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 font-bold">
                        Starting ₹{coaching.monthlyFee.toLocaleString("en-IN")}/month
                      </span>
                    )}
                    {coaching.schedule && (
                      <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                        🕒 {coaching.schedule}
                      </span>
                    )}
                    {coaching.board && (
                      <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                        🎓 {coaching.board}
                      </span>
                    )}
                    {coaching.establishedYear && (
                      <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                        🏛 Est. {coaching.establishedYear}
                      </span>
                    )}
                    {coaching.teachingModes && coaching.teachingModes.length > 0 && (
                      <span className="px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                        {coaching.teachingModes.join(" · ")}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Primary Contact Strip */}
              <div className="flex flex-wrap gap-2.5">
                {coaching.phone && (
                  <a
                    href={`tel:${coaching.phone}`}
                    className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-sm"
                  >
                    📞 Call Institute
                  </a>
                )}
                {coaching.whatsapp && (
                  <a
                    href={`https://wa.me/${coaching.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                  >
                    WhatsApp Inquiry
                  </a>
                )}
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold"
                >
                  Directions ↗
                </a>
              </div>
            </div>
          </section>

          {/* 2-Column Content */}
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {/* Overview & Subjects */}
              <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                <h2 className="font-display font-bold text-xl text-slate-900 mb-3">
                  About {coaching.name}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  {coaching.description ||
                    `${coaching.name} offers structured classroom coaching in ${cityName} with focused mentor guidance, test prep, and doubt clearance.`}
                </p>

                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Subjects &amp; Exam Focus
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[...coaching.subjects, ...(coaching.examCategories || [])]
                    .filter((v, i, a) => a.indexOf(v) === i)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              </section>

              {/* Batches & Fee Table */}
              <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-xl text-slate-900">
                    Batches &amp; Fee Structure
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {coaching.batches?.length || 1} Active Schedule(s)
                  </span>
                </div>

                {coaching.batches && coaching.batches.length > 0 ? (
                  <div className="space-y-3">
                    {coaching.batches.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-display font-bold text-base text-slate-900">
                            {b.name}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {b.subject || "General"} &bull; {b.schedule || "Mon–Sat"} &bull;{" "}
                            {b.time_range || "Morning / Evening"} &bull; {b.mode || "Offline"}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {b.fee ? (
                            <span className="font-bold text-sm text-primary-700">
                              ₹{Number(b.fee).toLocaleString("en-IN")}/mo
                            </span>
                          ) : null}
                          {b.seats_left != null && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                              {b.seats_left} seats left
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">
                        {coaching.stream || "Foundation"} &amp; Classroom Batches
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        Timing: {coaching.schedule || "Mon–Sat"} &bull; Lead Faculty:{" "}
                        {coaching.teacherName || "Faculty Team"}
                      </div>
                    </div>
                    <div className="font-bold text-sm text-primary-700">
                      ₹{(coaching.monthlyFee || 2500).toLocaleString("en-IN")}/mo avg
                    </div>
                  </div>
                )}
              </section>

              <CoachingGallery
                coachingName={coaching.name}
                items={coaching.gallery || []}
              />

              {((coaching.amenities && coaching.amenities.length > 0) ||
                (coaching.languages && coaching.languages.length > 0) ||
                coaching.landmark) && (
                <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                  <h2 className="font-display font-bold text-xl text-slate-900 mb-4">
                    Campus Facilities &amp; Study Environment
                  </h2>
                  <div className="space-y-3">
                    {coaching.landmark && (
                      <p className="text-xs text-slate-600">
                        <span className="font-bold text-slate-800">Nearest Landmark:</span>{" "}
                        {coaching.landmark}
                      </p>
                    )}
                    {coaching.languages && coaching.languages.length > 0 && (
                      <p className="text-xs text-slate-600">
                        <span className="font-bold text-slate-800">Medium of Instruction:</span>{" "}
                        {coaching.languages.join(", ")}
                      </p>
                    )}
                    {coaching.amenities && coaching.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {coaching.amenities.map((am) => (
                          <span
                            key={am}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
                          >
                            ✓ {am}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Academic & Facility Scorecard */}
              <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
                <h2 className="font-display font-bold text-xl text-slate-900 mb-4">
                  Community Score Breakdown
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: "Teaching Quality", score: coaching.teachingQuality },
                    { label: "Concept Clarity", score: coaching.conceptClarity },
                    { label: "Campus Infrastructure", score: coaching.infrastructure },
                    { label: "Fee Value for Money", score: coaching.valueForMoney },
                  ].map((m) => (
                    <div key={m.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                        <span>{m.label}</span>
                        <span className="text-slate-900 font-bold">{m.score.toFixed(1)} / 5</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${Math.min(100, (m.score / 5) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sticky Trust & Location Column */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5 sticky top-24">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900 mb-2">
                    Campus &amp; Neighborhood Map
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {coaching.fullAddress || coaching.location}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={
                        coaching.postalCode
                          ? `/map?pincode=${coaching.postalCode}`
                          : `/map?city=${encodeURIComponent(cityName)}`
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                    >
                      📍 View Nearby on Pincode Map &rarr;
                    </Link>
                  </div>
                </div>

                <CoachingInteractiveActions
                  coachingId={coaching.id}
                  coachingName={coaching.name}
                  canonicalUrl={canonicalUrl}
                  isVerified={coaching.isVerified}
                  city={cityName}
                />
              </div>
            </aside>
          </div>

          {/* Nearby Coachings Internal Backlinks */}
          {coaching.nearbyCoachings && coaching.nearbyCoachings.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-2xl text-slate-900">
                  Coachings Near {cityName} (Within 35 km)
                </h2>
                <Link
                  href={`/coachings-in-${citySlug}`}
                  className="text-sm font-semibold text-primary-600 hover:underline"
                >
                  View all in {cityName} &rarr;
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {coaching.nearbyCoachings.map((near) => (
                  <Link
                    key={near.id}
                    href={`/coaching/${encodeURIComponent(near.slug || near.id)}`}
                    className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-primary-300 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-600">
                        ★ {near.rating.toFixed(1)}
                      </span>
                      <span className="text-[11px] text-slate-500">{near.distanceKm} km away</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 truncate">
                      {near.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-1">{near.location}</p>
                    <div className="mt-3 text-xs font-semibold text-primary-700">
                      {near.monthlyFee ? `₹${near.monthlyFee.toLocaleString("en-IN")}/mo` : "Fee on inquiry"}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
