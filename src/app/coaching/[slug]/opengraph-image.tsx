import { ImageResponse } from "next/og";
import { fetchCoachingProfile } from "@/lib/api";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CoachingOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const coaching = await fetchCoachingProfile(slug);

  const name = coaching?.name || "Coaching Institute";
  const city = coaching?.city || coaching?.location || "India";
  const rating = coaching?.rating?.toFixed(1) || "4.6";
  const fee = coaching?.monthlyFee ? `₹${coaching.monthlyFee.toLocaleString("en-IN")}/mo` : "View Fees";
  const subjects = (coaching?.subjects || ["Verified Directory"]).slice(0, 3).join(" • ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 65%, #1d4ed8 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              fontSize: 22,
              fontWeight: 700,
              color: "#93c5fd",
            }}
          >
            CoachingsNearMe.in &bull; Local Directory
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: coaching?.isVerified ? "#10b981" : "#f59e0b",
              color: "#0f172a",
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {coaching?.isVerified ? "✓ Verified" : `★ ${rating} Rated`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
          <div style={{ fontSize: 30, color: "#cbd5e1" }}>📍 {city}</div>
          <div style={{ fontSize: 26, color: "#93c5fd", marginTop: "6px" }}>{subjects}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "24px",
            fontSize: 24,
            color: "#e2e8f0",
          }}
        >
          <span>Starting Fee: {fee}</span>
          <span>Compare Batches &amp; Reviews &rarr;</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
