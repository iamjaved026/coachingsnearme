import { NextResponse } from "next/server";

const DEFAULT_SHA256 =
  "36:36:31:F6:83:DD:4A:75:C1:C1:ED:8E:A1:D8:48:40:B2:B5:07:F5:2D:75:12:C3:9C:79:62:08:38:02:4A:48";

export async function GET() {
  const extraFingerprints = (process.env.ANDROID_APP_SHA256_FINGERPRINTS || "")
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

  const fingerprints = Array.from(new Set([DEFAULT_SHA256, ...extraFingerprints]));

  const payload = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "in.coachingsnearme.android",
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
