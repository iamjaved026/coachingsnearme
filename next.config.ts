import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/coachings-in-:city",
        destination: "/city/:city",
      },
      {
        source: "/coachings-in-:city/:category",
        destination: "/city/:city/:category",
      },
      {
        source: "/:key([a-fA-F0-9-]{24,128})\\.txt",
        destination: "/api/indexnow-key?key=:key",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
