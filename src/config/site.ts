export const siteConfig = {
  name: "CoachingsNearMe",
  url: "https://coachingsnearme.in",
  apiUrl: process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "https://api.coachingsnearme.in",
  tagline: "Discover Verified Coachings, Pincode Map & Student Batch Workspace",
  description:
    "Search local coaching institutes by pincode on our live interactive map, compare transparent fees & honest student reviews, and organize notes & homework in one app. Public rollout starts Early March 2027.",
  launchCity: "Teghra, Bihar",
  launchWindow: "Early March 2027",
  launchDateIso: "2027-03-05T04:30:00.000Z",

  directoryCities: [
    { slug: "teghra", name: "Teghra", state: "Bihar", pincode: "851133" },
    { slug: "begusarai", name: "Begusarai", state: "Bihar", pincode: "851101" },
    { slug: "patna", name: "Patna", state: "Bihar", pincode: "800001" },
    { slug: "delhi", name: "Delhi", state: "Delhi", pincode: "110092" },
    { slug: "kota", name: "Kota", state: "Rajasthan", pincode: "324005" },
    { slug: "gaya", name: "Gaya", state: "Bihar", pincode: "823001" },
  ],

  support: {
    email: "support@coachingsnearme.in",
    phone: "+91 6207069013",
    hours: "Mon-Sat, 9 AM - 6 PM",
  },

  address: {
    street: "Teghra Main Road",
    city: "Teghra",
    state: "Bihar",
    pincode: "851133",
    country: "India",
  },

  socials: {
    twitter: "https://x.com/iamjaved026",
    instagram: "https://instagram.com/iamjaved026",
    linkedin: "https://linkedin.com/in/iamjaved026",
    github: "https://github.com/iamjaved026",
    crunchbase: "https://www.crunchbase.com/organization/coachings-near-me",
  },

  founder: {
    name: "Javed Hussain",
    displayName: "Javed Hussain",
    username: "iamjaved026",
  },

  navigation: [
    { name: "Explore Map", href: "/map" },
    { name: "Teghra Hub", href: "/coachings-in-teghra" },
    { name: "Features", href: "/#features" },
    { name: "March 2027 Launch", href: "/#roadmap" },
    { name: "Reviews", href: "/#reviews" },
    { name: "Early Access", href: "/early-access" },
  ],

  footerLinks: {
    platform: [
      { name: "Interactive Coaching Map", href: "/map" },
      { name: "Add Missing Coaching", href: "/map?action=suggest" },
      { name: "Request Early Access", href: "/early-access" },
      { name: "Features & Batch OS", href: "/#features" },
      { name: "March 2027 Roadmap", href: "/#roadmap" },
    ],
    topCities: [
      { name: "Coachings in Teghra", href: "/coachings-in-teghra" },
      { name: "Coachings in Begusarai", href: "/coachings-in-begusarai" },
      { name: "Coachings in Patna", href: "/coachings-in-patna" },
      { name: "Coachings in Delhi", href: "/coachings-in-delhi" },
      { name: "Coachings in Kota", href: "/coachings-in-kota" },
    ],
    company: [
      { name: "About Us", href: "/about" },
      { name: "Contact Us", href: "/contact" },
      { name: "Crunchbase Profile", href: "https://www.crunchbase.com/organization/coachings-near-me" },
      { name: "Founder Profile", href: "https://github.com/iamjaved026" },
    ],
    legal: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Tester Terms & Conditions", href: "/tester-terms" },
      { name: "Tester Privacy Policy", href: "/tester-privacy" },
      { name: "Tester NDA Agreement", href: "/tester-nda" },
    ],
  },

  cta: {
    primary: "Get Early Access",
    secondary: "Explore Live Map",
  },
};

export type SiteConfig = typeof siteConfig;
