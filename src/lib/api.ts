import { siteConfig } from "@/config/site";

export interface CoachingBatchItem {
  id: string;
  name: string;
  course?: string;
  subject?: string;
  teacher?: string;
  schedule?: string;
  time_range?: string;
  mode?: string;
  fee?: number;
  seats_left?: number;
  total_seats?: number;
  start_date?: string;
}

export interface CoachingListItem {
  id: string;
  slug: string;
  canonicalSlug?: string;
  name: string;
  description: string;
  imageUrl: string;
  logoUrl?: string;
  bannerUrl?: string;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  subjects: string[];
  isVerified: boolean;
  crowdLevel: string;
  monthlyFee?: number;
  location: string;
  city?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  claimStatus?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  updatedAt?: string;
}

export interface CoachingGalleryItem {
  id: string;
  url: string;
  category: string;
  caption?: string;
}

export interface CoachingProfile extends CoachingListItem {
  schedule?: string;
  seatsLeft?: number;
  teachingQuality: number;
  conceptClarity: number;
  infrastructure: number;
  valueForMoney: number;
  successRate: number;
  studentCount: number;
  stream?: string;
  board?: string;
  examCategories: string[];
  teacherName?: string;
  fullAddress?: string;
  landmark?: string;
  establishedYear?: number;
  teachingModes?: string[];
  languages?: string[];
  amenities?: string[];
  gallery?: CoachingGalleryItem[];
  batches?: CoachingBatchItem[];
  nearbyCoachings?: CoachingListItem[];
}

export interface MapDirectoryResponse {
  center: {
    latitude: number;
    longitude: number;
    zoom: number;
    pincode?: string;
    city: string;
    district?: string;
    state?: string;
  };
  total: number;
  items: CoachingListItem[];
}

export interface CityDirectoryDetail {
  citySlug: string;
  city: string;
  state: string;
  category: string | null;
  totalCount: number;
  verifiedCount: number;
  avgMonthlyFee: number;
  pincodes: string[];
  topSubjects: string[];
  coachings: CoachingListItem[];
}

export interface WaitlistStatsResponse {
  totalSignups: number;
  studentSignups: number;
  instituteSignups: number;
  targetLaunchWindow: string;
  targetLaunchIsoDate: string;
  topDemandCities: Array<{ city: string; count: number }>;
  waveBreakdown: Record<string, number>;
}

export interface EarlyAccessTicketResponse {
  id: string;
  ticketCode: string;
  fullName: string;
  email: string;
  role: string;
  wave: string;
  waveLabel: string;
  queuePosition: number;
  priorityScore: number;
  city: string;
  pincode?: string;
  targetLaunchWindow: string;
  referralUrl: string;
  alreadyRegistered: boolean;
  emailDispatched: boolean;
}

export function getApiBaseUrl(): string {
  return (
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    siteConfig.apiUrl ||
    "https://api.coachingsnearme.in"
  ).replace(/\/+$/, "");
}

async function safeFetchJson<T>(
  url: string,
  init?: RequestInit & { revalidate?: number; timeoutMs?: number }
): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), init?.timeoutMs || 6000);
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      next: init?.revalidate !== undefined ? { revalidate: init.revalidate } : undefined,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? json) as T;
  } catch {
    return null;
  }
}

export interface CoachingSeoStatus {
  action: "ok" | "redirect" | "gone" | "not_found";
  httpStatus: 200 | 301 | 404 | 410;
  canonicalSlug?: string;
  seoNoindex?: boolean;
  lastModifiedAt?: string | null;
  reason?: string;
}

export async function fetchCoachingSeoStatus(idOrSlug: string): Promise<CoachingSeoStatus | null> {
  return safeFetchJson<CoachingSeoStatus>(
    `${getApiBaseUrl()}/v1/seo/coaching-status/${encodeURIComponent(idOrSlug)}`,
    { revalidate: 60 }
  );
}

export async function fetchCoachingProfile(idOrSlug: string): Promise<CoachingProfile | null> {
  return safeFetchJson<CoachingProfile>(
    `${getApiBaseUrl()}/v1/coachings/${encodeURIComponent(idOrSlug)}`,
    { revalidate: 60 }
  );
}

export async function fetchMapDirectory(params: Record<string, string | number | boolean | undefined>): Promise<MapDirectoryResponse | null> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "" && v !== false) {
      qs.set(k, String(v));
    }
  }
  return safeFetchJson<MapDirectoryResponse>(
    `${getApiBaseUrl()}/v1/coachings/map?${qs.toString()}`,
    { revalidate: 30 }
  );
}

export async function fetchDirectoryCities(): Promise<
  Array<{ slug: string; city: string; state: string; totalCoachings: number; pincodes: string[] }>
> {
  return (
    (await safeFetchJson(`${getApiBaseUrl()}/v1/coachings/directory/cities`, {
      revalidate: 300,
      timeoutMs: 15000,
    })) || []
  );
}

export async function fetchCityDirectory(
  citySlug: string,
  category?: string
): Promise<CityDirectoryDetail | null> {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return safeFetchJson<CityDirectoryDetail>(
    `${getApiBaseUrl()}/v1/coachings/city/${encodeURIComponent(citySlug)}${qs}`,
    { revalidate: 60 }
  );
}

export async function fetchSitemapSlugs(): Promise<
  Array<{ id: string; slug: string; updatedAt: string }>
> {
  return (
    (await safeFetchJson(`${getApiBaseUrl()}/v1/coachings/sitemap`, {
      revalidate: 300,
      timeoutMs: 15000,
    })) || []
  );
}

export async function fetchWaitlistStats(): Promise<WaitlistStatsResponse | null> {
  return safeFetchJson<WaitlistStatsResponse>(`${getApiBaseUrl()}/v1/waitlist/stats`, {
    revalidate: 45,
  });
}
