import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { fetchCoachingProfile } from "@/lib/api";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function cleanAscii(input: string, maxLen = 64): string {
  return (input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function getThemePalette(subjects: string[], categoryText: string) {
  const joined = `${subjects.join(" ")} ${categoryText}`.toLowerCase();
  if (joined.includes("cyber") || joined.includes("hack") || joined.includes("code") || joined.includes("computer")) {
    return {
      bg: "linear-gradient(135deg, #090d16 0%, #0f172a 55%, #064e3b 100%)",
      accent: "#10b981",
      pillBg: "rgba(16, 185, 129, 0.16)",
      pillBorder: "rgba(52, 211, 153, 0.35)",
      pillText: "#6ee7b7",
      cardBorder: "rgba(16, 185, 129, 0.25)",
    };
  }
  if (joined.includes("neet") || joined.includes("bio") || joined.includes("medical")) {
    return {
      bg: "linear-gradient(135deg, #0b132b 0%, #1e3a8a 60%, #0e7490 100%)",
      accent: "#38bdf8",
      pillBg: "rgba(56, 189, 248, 0.16)",
      pillBorder: "rgba(125, 211, 252, 0.35)",
      pillText: "#bae6fd",
      cardBorder: "rgba(56, 189, 248, 0.25)",
    };
  }
  return {
    bg: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 65%, #1d4ed8 100%)",
    accent: "#60a5fa",
    pillBg: "rgba(96, 165, 250, 0.16)",
    pillBorder: "rgba(147, 197, 253, 0.35)",
    pillText: "#bfdbfe",
    cardBorder: "rgba(147, 197, 253, 0.25)",
  };
}

function formatReadableNameFromSlug(slug: string): string {
  const cleaned = slug.replace(/-[a-f0-9]{6}$/i, "").replace(/^coaching_/, "");
  const parts = cleaned.split("-").filter(Boolean);
  if (parts.length === 0) return "Coaching Institute";
  return parts
    .slice(0, 6)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function loadOgFonts() {
  try {
    const fontsDir = path.join(process.cwd(), "src", "assets", "fonts");
    const [regular, semiBold, bold] = await Promise.all([
      readFile(path.join(fontsDir, "PublicSans-Regular.ttf")),
      readFile(path.join(fontsDir, "PublicSans-SemiBold.ttf")),
      readFile(path.join(fontsDir, "PublicSans-Bold.ttf")),
    ]);
    return [
      { name: "PublicSans", data: regular, weight: 400 as const, style: "normal" as const },
      { name: "PublicSans", data: semiBold, weight: 600 as const, style: "normal" as const },
      { name: "PublicSans", data: bold, weight: 700 as const, style: "normal" as const },
    ];
  } catch {
    return undefined;
  }
}

export default async function CoachingOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fonts = await loadOgFonts();
  const coaching = await fetchCoachingProfile(slug).catch(() => null);

  const rawName = coaching?.name || formatReadableNameFromSlug(slug);
  const name = cleanAscii(rawName, 44) || "Coaching Institute";
  const city = cleanAscii(coaching?.city || coaching?.location || "India", 42) || "India";
  const rating = coaching?.rating ? coaching.rating.toFixed(1) : "4.6";
  const feeText = coaching?.monthlyFee
    ? `Rs. ${coaching.monthlyFee.toLocaleString("en-IN")}/mo`
    : "View Fees";
  const subjectChips = (coaching?.subjects?.length ? coaching.subjects : ["Verified Coaching", "Batches & Fees"])
    .slice(0, 3)
    .map((s) => cleanAscii(s, 22))
    .filter(Boolean);

  const monogram = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "CN";

  const theme = getThemePalette(subjectChips, `${coaching?.stream || ""} ${name}`);
  const titleFontSize = name.length > 26 ? 48 : 56;
  const isVerified = Boolean(coaching?.isVerified);
  const statusLabel = isVerified ? "Verified Institute" : `${rating} Star Rated`;

  try {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 56px",
            background: theme.bg,
            color: "#ffffff",
            fontFamily: fonts ? "PublicSans" : "sans-serif",
          }}
        >
          {/* Top Brand + Status Row */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  fontSize: "20px",
                  fontWeight: 700,
                }}
              >
                CN
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: "22px", fontWeight: 700, color: "#ffffff" }}>
                  CoachingsNearMe.in
                </div>
                <div style={{ display: "flex", fontSize: "13px", color: "#94a3b8" }}>
                  VERIFIED COACHING DIRECTORY
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "8px",
                padding: "10px 20px",
                borderRadius: "999px",
                backgroundColor: isVerified ? "#10b981" : "#f59e0b",
                color: "#0f172a",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                {isVerified ? (
                  <path
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill="#0f172a"
                  />
                )}
              </svg>
              <span>{statusLabel}</span>
            </div>
          </div>

          {/* Main Institute Showcase Row */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "36px",
              width: "100%",
            }}
          >
            {/* Left Info */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                flex: 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: titleFontSize,
                  fontWeight: 700,
                  lineHeight: 1.12,
                  color: "#ffffff",
                }}
              >
                {name}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "24px",
                  color: "#cbd5e1",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
                    stroke={theme.accent}
                    strokeWidth="2.2"
                  />
                  <circle cx="12" cy="10" r="3" stroke={theme.accent} strokeWidth="2.2" />
                </svg>
                <span>{city}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginTop: "6px",
                }}
              >
                {subjectChips.map((chip) => (
                  <div
                    key={chip}
                    style={{
                      display: "flex",
                      padding: "8px 16px",
                      borderRadius: "12px",
                      backgroundColor: theme.pillBg,
                      border: `1px solid ${theme.pillBorder}`,
                      color: theme.pillText,
                      fontSize: "19px",
                      fontWeight: 600,
                    }}
                  >
                    {chip}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Key Metrics Card */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: "290px",
                padding: "24px",
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: `1px solid ${theme.cardBorder}`,
                gap: "18px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "58px",
                    height: "58px",
                    borderRadius: "16px",
                    backgroundColor: "#ffffff",
                    color: "#0f172a",
                    fontSize: "24px",
                    fontWeight: 700,
                  }}
                >
                  {monogram}
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", fontSize: "14px", color: "#94a3b8" }}>Rating</div>
                  <div style={{ display: "flex", fontSize: "26px", fontWeight: 700, color: "#fbbf24" }}>
                    {`${rating} / 5.0`}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderTop: "1px solid rgba(255,255,255,0.12)",
                  paddingTop: "14px",
                  gap: "4px",
                }}
              >
                <div style={{ display: "flex", fontSize: "14px", color: "#94a3b8" }}>
                  Starting Tuition Fee
                </div>
                <div style={{ display: "flex", fontSize: "26px", fontWeight: 700, color: "#ffffff" }}>
                  {feeText}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Strip */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid rgba(255, 255, 255, 0.16)",
              paddingTop: "20px",
              fontSize: "20px",
              color: "#e2e8f0",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", color: "#94a3b8" }}>
              {`coachingsnearme.in/coaching/${cleanAscii(slug, 44)}`}
            </div>
            <div style={{ display: "flex", fontWeight: 700, color: theme.accent }}>
              {"View Batches, Fees & Reviews ->"}
            </div>
          </div>
        </div>
      ),
      {
        ...size,
        ...(fonts ? { fonts } : {}),
      }
    );
  } catch {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#0f172a",
            color: "#ffffff",
            fontFamily: "sans-serif",
            padding: "48px",
          }}
        >
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700 }}>{name}</div>
          <div style={{ display: "flex", fontSize: 28, color: "#93c5fd", marginTop: "16px" }}>
            CoachingsNearMe.in
          </div>
        </div>
      ),
      { ...size }
    );
  }
}
