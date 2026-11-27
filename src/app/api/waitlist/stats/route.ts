import { NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function GET() {
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/v1/waitlist/stats`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(5000),
    });
    const json = await upstream.json();
    return NextResponse.json(json, { status: upstream.status });
  } catch {
    return NextResponse.json(
      {
        success: true,
        data: {
          totalSignups: 0,
          studentSignups: 0,
          instituteSignups: 0,
          targetLaunchWindow: "Early March 2027",
          targetLaunchIsoDate: "2027-03-05T04:30:00.000Z",
          topDemandCities: [{ city: "Teghra", count: 0 }],
          waveBreakdown: { wave_1_teghra: 0, wave_2_bihar: 0, wave_3_india: 0 },
        },
      },
      { status: 200 }
    );
  }
}
