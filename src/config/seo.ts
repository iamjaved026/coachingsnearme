import { Metadata } from "next";
import { siteConfig } from "./site";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  icons?: string;
  noIndex?: boolean;
  keywords?: string[];
  canonical?: string;
  path?: string;
}

export function constructMetadata({
  title = `${siteConfig.name} — Verified Local Coachings, Pincode Map & Batch Workspace`,
  description = siteConfig.description,
  image = "/og-image.png",
  icons = "/icon.png",
  noIndex = false,
  keywords = [
    "coachings near me",
    "best coaching centers near me",
    "local coaching directory India",
    "coaching centers in Teghra",
    "coaching institutes in Begusarai",
    "coaching institutes in Patna",
    "search coaching by pincode map",
    "verified coaching reviews",
    "JEE NEET coaching near me",
    "CoachingsNearMe early March 2027",
  ],
  canonical,
  path,
}: SEOProps = {}): Metadata {
  const fullTitle =
    title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;

  const resolvedCanonical =
    canonical ||
    (path
      ? `${siteConfig.url}${path === "/" ? "" : path.startsWith("/") ? path : `/${path}`}`
      : undefined);

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(", "),
    authors: [{ name: siteConfig.founder.displayName, url: siteConfig.socials.twitter }],
    creator: siteConfig.founder.displayName,
    publisher: siteConfig.name,
    openGraph: {
      title: fullTitle,
      description,
      url: resolvedCanonical || siteConfig.url,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — Verified Local Coaching Discovery & Map`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
      creator: "@iamjaved026",
    },
    icons: {
      icon: icons,
      shortcut: icons,
      apple: "/apple-icon.png",
    },
    metadataBase: new URL(siteConfig.url),
    ...(resolvedCanonical
      ? {
          alternates: {
            canonical: resolvedCanonical,
          },
        }
      : {}),
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}
