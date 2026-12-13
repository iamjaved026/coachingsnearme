import type { Metadata } from "next";
import { Alatsi, Instrument_Sans, Inter, Outfit, Red_Hat_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const alatsi = Alatsi({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-cnm-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-cnm-body",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  variable: "--font-cnm-mono",
  display: "swap",
});

import { constructMetadata } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { Analytics } from "@vercel/analytics/next";

const verificationOther: Record<string, string> = {};
if (process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION) {
  verificationOther["msvalidate.01"] = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;
}

export const metadata: Metadata = {
  ...constructMetadata(),
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION ||
  Object.keys(verificationOther).length > 0
    ? {
        verification: {
          ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
            ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
            : {}),
          ...(process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION
            ? { yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION }
            : {}),
          ...(Object.keys(verificationOther).length > 0 ? { other: verificationOther } : {}),
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      legalName: siteConfig.name,
      url: siteConfig.url,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
      description: siteConfig.description,
      founder: {
        "@type": "Person",
        name: siteConfig.founder.name,
        url: siteConfig.socials.github,
        sameAs: [
          siteConfig.socials.twitter,
          siteConfig.socials.instagram,
          siteConfig.socials.linkedin,
          siteConfig.socials.github,
        ],
      },
      sameAs: [
        siteConfig.socials.crunchbase,
        siteConfig.socials.twitter,
        siteConfig.socials.linkedin,
        siteConfig.socials.github,
        siteConfig.socials.instagram,
      ],
      address: {
        "@type": "PostalAddress",
        streetAddress: siteConfig.address.street,
        addressLocality: siteConfig.address.city,
        addressRegion: siteConfig.address.state,
        postalCode: siteConfig.address.pincode,
        addressCountry: siteConfig.address.country,
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: siteConfig.support.phone,
        contactType: "customer service",
        email: siteConfig.support.email,
        areaServed: siteConfig.address.country,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      publisher: {
        "@id": `${siteConfig.url}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteConfig.url}/map?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": ["WebApplication", "SoftwareApplication"],
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      applicationCategory: "EducationalApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      author: {
        "@type": "Person",
        name: siteConfig.founder.name,
        url: siteConfig.socials.github,
        sameAs: [
          siteConfig.socials.twitter,
          siteConfig.socials.instagram,
          siteConfig.socials.linkedin,
          siteConfig.socials.github,
        ],
      },
      featureList: [
        "Hyperlocal Coaching Discovery",
        "Verified Anonymous Student Reviews",
        "Interactive Batch Timetable & Attendance",
        "Homework & Study Notes Distribution",
        "Institute Listing & Directory",
        "Early Access Beta Registration",
      ],
      provider: {
        "@id": `${siteConfig.url}/#organization`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: siteConfig.founder.name,
      url: siteConfig.socials.github,
      sameAs: [
        siteConfig.socials.twitter,
        siteConfig.socials.instagram,
        siteConfig.socials.linkedin,
        siteConfig.socials.github,
      ],
      jobTitle: "Founder & Creator",
      worksFor: {
        "@id": `${siteConfig.url}/#organization`,
      },
    },
  ];

  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} ${alatsi.variable} ${instrumentSans.variable} ${redHatMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
