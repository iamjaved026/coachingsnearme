import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { siteConfig } from "@/config/site";
import type { CityDirectoryDetail } from "@/lib/api";

const CATEGORY_TABS = [
  { slug: "", label: "All Coachings" },
  { slug: "jee-main", label: "JEE Main & Adv" },
  { slug: "neet", label: "NEET Medical" },
  { slug: "cbse-tuitions", label: "CBSE / Boards" },
  { slug: "physics", label: "Physics" },
  { slug: "mathematics", label: "Mathematics" },
];

export default function CityHubView({
  detail,
  activeCategorySlug = "",
}: {
  detail: CityDirectoryDetail;
  activeCategorySlug?: string;
}) {
  const categoryTitle =
    CATEGORY_TABS.find((t) => t.slug === activeCategorySlug)?.label ||
    (activeCategorySlug ? activeCategorySlug.toUpperCase() : "All Subjects");

  const pageUrl = activeCategorySlug
    ? `${siteConfig.url}/coachings-in-${detail.citySlug}/${activeCategorySlug}`
    : `${siteConfig.url}/coachings-in-${detail.citySlug}`;

  const structuredLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How many verified coaching centers are mapped in ${detail.city}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `CoachingsNearMe currently lists ${detail.totalCount} institutes in ${detail.city} (${detail.verifiedCount} field-verified), with average monthly fees around ₹${detail.avgMonthlyFee}.`,
            },
          },
          {
            "@type": "Question",
            name: `Can I suggest a local coaching in ${detail.city} that is missing?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Yes! Open our Interactive Map and click "Add Missing Coaching" with the 6-digit pincode so our verification team can inspect and add it.`,
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          {
            "@type": "ListItem",
            position: 2,
            name: `Coachings in ${detail.city}`,
            item: `${siteConfig.url}/coachings-in-${detail.citySlug}`,
          },
          ...(activeCategorySlug
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: categoryTitle,
                  item: pageUrl,
                },
              ]
            : []),
        ],
      },
      ...(detail.coachings.length > 0
        ? [
            {
              "@type": "ItemList",
              name: `${categoryTitle} Coaching Institutes in ${detail.city}`,
              numberOfItems: detail.coachings.length,
              itemListElement: detail.coachings.slice(0, 20).map((c, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: c.name,
                url: `${siteConfig.url}/coaching/${encodeURIComponent(c.slug || c.id)}`,
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredLd) }}
      />
      <Navbar />
      <main className="min-h-screen pt-24 pb-20 bg-slate-50">
        <div className="section-container">
          {/* City Hub Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 text-white p-8 sm:p-12 mb-8 shadow-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-primary-300 font-semibold uppercase tracking-wider mb-3">
              <Link href="/" className="hover:underline">
                Home
              </Link>
              <span>/</span>
              <span>{detail.city}, {detail.state}</span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4">
              {activeCategorySlug ? `${categoryTitle} Coachings` : "Best Coaching Institutes"} in{" "}
              <span className="text-primary-300">{detail.city}</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl mb-7 leading-relaxed">
              Explore transparent tuition fees, faculty batches, verified student ratings, and map
              locations across {detail.city}
              {detail.pincodes.length > 0 ? ` (PINs: ${detail.pincodes.join(", ")})` : ""}.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
              <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                <div className="text-2xl font-bold">{detail.totalCount}</div>
                <div className="text-xs text-slate-300">Mapped Institutes</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                <div className="text-2xl font-bold text-emerald-300">{detail.verifiedCount}</div>
                <div className="text-xs text-slate-300">Field Verified</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                <div className="text-2xl font-bold">
                  {detail.avgMonthlyFee > 0 ? `₹${detail.avgMonthlyFee.toLocaleString("en-IN")}` : "—"}
                </div>
                <div className="text-xs text-slate-300">Avg Fee / Month</div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                <div className="text-2xl font-bold">Mar 2027</div>
                <div className="text-xs text-slate-300">App Public Launch</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/map?city=${encodeURIComponent(detail.city)}`}
                className="px-5 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100"
              >
                📍 Open {detail.city} on Live Map
              </Link>
              <Link
                href="/map?action=suggest"
                className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs"
              >
                + Add Missing Coaching in {detail.city}
              </Link>
            </div>
          </div>

          {/* Exam / Subject Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORY_TABS.map((tab) => {
              const active = tab.slug === activeCategorySlug;
              const href = tab.slug
                ? `/coachings-in-${detail.citySlug}/${tab.slug}`
                : `/coachings-in-${detail.citySlug}`;
              return (
                <Link
                  key={tab.label}
                  href={href}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {/* Coaching Cards Grid */}
          {detail.coachings.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
              <h2 className="font-display font-bold text-xl text-slate-900 mb-2">
                No public listings match this filter in {detail.city} yet
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Our verification team is actively onboarding institutes in {detail.city}. Know a
                great coaching center here?
              </p>
              <Link
                href="/map?action=suggest"
                className="inline-block px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold text-xs"
              >
                Suggest a Coaching in {detail.city} &rarr;
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {detail.coachings.map((item) => (
                <Link
                  key={item.id}
                  href={`/coaching/${encodeURIComponent(item.slug || item.id)}`}
                  className="group rounded-3xl bg-white border border-slate-200 p-6 hover:border-primary-300 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {item.logoUrl || item.imageUrl ? (
                          <img
                            src={item.logoUrl || item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-display font-bold text-xl text-primary-700">
                            {item.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display font-bold text-base text-slate-900 group-hover:text-primary-700 truncate">
                            {item.name}
                          </h2>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{item.location}</p>
                        <div className="flex items-center gap-2 mt-1.5 text-xs">
                          <span className="font-bold text-amber-600">★ {item.rating.toFixed(1)}</span>
                          {item.isVerified && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-4">{item.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {item.subjects.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">
                      ₹{(item.monthlyFee || 2500).toLocaleString("en-IN")}/month
                    </span>
                    <span className="font-bold text-primary-600">View Batches &rarr;</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Cross-City Backlink Bar */}
          <div className="mt-14 pt-10 border-t border-slate-200">
            <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
              Explore Other Education Hubs Across India
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {siteConfig.directoryCities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/coachings-in-${c.slug}`}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-primary-300 text-xs font-semibold text-slate-700"
                >
                  Coachings in {c.name} ({c.pincode})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
