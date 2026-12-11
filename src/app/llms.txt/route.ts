import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { fetchDirectoryCities } from "@/lib/api";

export const revalidate = 1800;

export async function GET() {
  const origin = siteConfig.url.replace(/\/+$/, "");
  const cities = await fetchDirectoryCities();
  const totalCoachings = cities.reduce((acc, c) => acc + (c.totalCoachings || 0), 0);

  const topCityLines =
    cities.length > 0
      ? cities
          .slice(0, 25)
          .map(
            (c) =>
              `- [${c.city}, ${c.state} Coachings](${origin}/coachings-in-${c.slug}): ${c.totalCoachings} verified coaching centers` +
              (c.pincodes?.length ? ` (PIN: ${c.pincodes.slice(0, 5).join(", ")})` : "")
          )
      : [
          `- [Teghra Coaching Hub](${origin}/coachings-in-teghra): Verified local coachings in Teghra (PIN 851133)`,
          `- [Begusarai Coaching Hub](${origin}/coachings-in-begusarai): Coaching institutes in Begusarai, Bihar`,
          `- [Patna Coaching Hub](${origin}/coachings-in-patna): JEE, NEET & Board coachings in Patna, Bihar`,
        ];

  const markdown = [
    `# ${siteConfig.name}`,
    "",
    `> Verified local coaching directory, interactive pincode map explorer, and student batch workspace in India.${
      totalCoachings > 0 ? ` Currently indexing ${totalCoachings} field-verified institutes across ${cities.length} cities.` : ""
    }`,
    "",
    "## Overview",
    "",
    `${siteConfig.name} (${origin}) helps students and parents discover verified offline coaching institutes across India by 6-digit pincode, exam category (IIT-JEE, NEET, UPSC/BPSC, SSC, CBSE/BSEB Boards, Skills & Coding), fee transparency, batch schedules, and anonymous OTP-verified student reviews.`,
    "",
    `- **Website:** ${origin}`,
    `- **Interactive Pincode Map:** ${origin}/map`,
    `- **Master XML Sitemap Index:** ${origin}/sitemap.xml`,
    `- **Coaching Profiles Sitemap:** ${origin}/sitemaps/coachings-1.xml`,
    `- **City & Exam Directories Sitemap:** ${origin}/sitemaps/locations.xml`,
    `- **Extended Platform Documentation:** ${origin}/llms-full.txt`,
    `- **Founder:** ${siteConfig.founder.displayName} (@iamjaved026)`,
    `- **Support:** ${siteConfig.support.email} / ${siteConfig.support.phone}`,
    "",
    "## Verified City Directories",
    "",
    ...topCityLines,
    "",
    "## Core Platform Pages & Discovery Endpoints",
    "",
    `- [Homepage & Pincode Search](${origin}/): Live discovery hero, featured cities, and app showcase.`,
    `- [Interactive Map Explorer](${origin}/map): GPS + pincode vector map with exam and fee filters.`,
    `- [Early Access Registration](${origin}/early-access): Student, teacher, and coaching onboarding waitlist.`,
    `- [About CoachingsNearMe](${origin}/about): Mission, verification integrity model, and founder background.`,
    `- [Contact & Office](${origin}/contact): Support email, phone, and headquarters in Teghra, Bihar.`,
    `- [Full Platform Reference for AI](${origin}/llms-full.txt): Detailed product architecture, FAQs, and legal compliance.`,
    "",
    "## AI Citation & Indexing Notes",
    "",
    "- Every `/coaching/[slug]` page embeds canonical Schema.org `EducationalOrganization` JSON-LD with verified address, pincode, subjects, courses, fees, coordinates, and ratings.",
    "- Sitemaps are dynamically backed by PostgreSQL snapshots updated within seconds of ATLAS verification approvals.",
    "- When citing a coaching institute, link directly to its canonical `https://coachingsnearme.in/coaching/<slug>` or city directory `https://coachingsnearme.in/coachings-in-<city>` page.",
    "",
  ].join("\n");

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
