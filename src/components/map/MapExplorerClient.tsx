"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Map as MapLibreMap, Marker as MapLibreMarker, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { CoachingListItem, MapDirectoryResponse } from "@/lib/api";
import MissingCoachingModal from "./MissingCoachingModal";

interface MapExplorerClientProps {
  initialData: MapDirectoryResponse;
  initialPincode?: string;
  initialQuery?: string;
  autoOpenSuggest?: boolean;
}

type MapLibreModule = typeof import("maplibre-gl");
type WebMapStyle = "voyager" | "osm" | "satellite";

const VOYAGER_STREETS_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "carto-voyager": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
        "https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      maxzoom: 18,
      attribution: "© OpenStreetMap contributors © CARTO",
    },
  },
  layers: [
    { id: "voyager-base", type: "raster", source: "carto-voyager", minzoom: 0, maxzoom: 22 },
  ],
};

const OSM_DETAILED_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "osm-standard": {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    { id: "osm-base", type: "raster", source: "osm-standard", minzoom: 0, maxzoom: 22 },
  ],
};

const SATELLITE_COMPOSITE_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "esri-imagery": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
      attribution: "Tiles © Esri",
    },
    "esri-roads": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
    },
    "esri-labels": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
    },
  },
  layers: [
    { id: "sat-base", type: "raster", source: "esri-imagery", minzoom: 0, maxzoom: 22 },
    { id: "sat-roads", type: "raster", source: "esri-roads", minzoom: 0, maxzoom: 22, paint: { "raster-opacity": 0.85 } },
    { id: "sat-labels", type: "raster", source: "esri-labels", minzoom: 0, maxzoom: 22 },
  ],
};

function getMapStyleSource(mode: WebMapStyle): StyleSpecification {
  if (mode === "osm") return OSM_DETAILED_STYLE;
  if (mode === "satellite") return SATELLITE_COMPOSITE_STYLE;
  return VOYAGER_STREETS_STYLE;
}

function renderMapMarkers(
  map: MapLibreMap,
  maplibre: MapLibreModule,
  items: CoachingListItem[],
  selectedId: string | null,
  markersRef: React.MutableRefObject<MapLibreMarker[]>,
  onSelect: (id: string) => void
) {
  markersRef.current.forEach((m) => m.remove());
  markersRef.current = [];

  for (const item of items) {
    if (item.latitude == null || item.longitude == null) continue;
    const isSelected = item.id === selectedId;
    const feeLabel = item.monthlyFee ? `₹${item.monthlyFee.toLocaleString("en-IN")}` : "Open";

    const el = document.createElement("button");
    el.type = "button";
    el.className = `px-2.5 py-1.5 rounded-full text-[11px] font-bold shadow-lg border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
      isSelected
        ? "bg-slate-950 text-white border-white ring-4 ring-primary-500/35 scale-110 z-20"
        : item.isVerified
        ? "bg-primary-600 text-white border-white hover:bg-primary-700 hover:scale-105"
        : "bg-white text-slate-900 border-slate-300 hover:border-primary-400 hover:scale-105"
    }`;
    el.textContent = item.isVerified
      ? `✓ ${item.name.slice(0, 14)} · ${feeLabel}`
      : `${item.name.slice(0, 14)} · ${feeLabel}`;

    const safeTitle = item.name.replace(/[<>&]/g, "");
    const safeLoc = item.location.replace(/[<>&]/g, "");
    const safeSubjects = item.subjects.slice(0, 2).join(" • ").replace(/[<>&]/g, "");
    const popup = new maplibre.Popup({ offset: 20, maxWidth: "270px" }).setHTML(
      `<div style="font-family:Inter,sans-serif;padding:6px">
        <div style="font-weight:800;font-size:13.5px;color:#0f172a;margin-bottom:2px">${safeTitle}</div>
        <div style="font-size:11px;color:#475569;margin-bottom:4px">${safeLoc}</div>
        ${safeSubjects ? `<div style="font-size:10.5px;color:#2563eb;font-weight:600;margin-bottom:8px">${safeSubjects}</div>` : ""}
        <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e2e8f0;padding-top:6px;font-size:11px">
          <span style="color:#d97706;font-weight:700">★ ${item.rating.toFixed(1)} · ${feeLabel}/mo</span>
          <a href="/coaching/${encodeURIComponent(item.slug || item.id)}" style="color:#1d4ed8;font-weight:700;text-decoration:none">Profile →</a>
        </div>
      </div>`
    );

    const lat = item.latitude;
    const lng = item.longitude;
    el.addEventListener("click", () => {
      onSelect(item.id);
      map.flyTo({ center: [lng, lat], zoom: 15.2, essential: true });
    });

    const marker = new maplibre.Marker({ element: el })
      .setLngLat([lng, lat])
      .setPopup(popup)
      .addTo(map);
    markersRef.current.push(marker);
  }
}

export default function MapExplorerClient({
  initialData,
  initialPincode = "",
  initialQuery = "",
  autoOpenSuggest = false,
}: MapExplorerClientProps) {
  const router = useRouter();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<MapLibreMarker[]>([]);

  const [pincodeInput, setPincodeInput] = useState(initialPincode);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [maxFee, setMaxFee] = useState<number | undefined>(undefined);
  const [mapStyle, setMapStyle] = useState<WebMapStyle>("voyager");
  const [data, setData] = useState<MapDirectoryResponse>(initialData);
  const [selectedId, setSelectedId] = useState<string | null>(initialData.items[0]?.id || null);
  const [loading, setLoading] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [mobileView, setMobileView] = useState<"split" | "map" | "list">("split");
  const [suggestOpen, setSuggestOpen] = useState(autoOpenSuggest);

  const runSearch = async (opts?: {
    pincode?: string;
    q?: string;
    verified?: boolean;
    fee?: number;
  }) => {
    const nextPin = opts?.pincode !== undefined ? opts.pincode : pincodeInput;
    const nextQ = opts?.q !== undefined ? opts.q : queryInput;
    const nextVerified = opts?.verified !== undefined ? opts.verified : verifiedOnly;
    const nextFee = opts?.fee !== undefined ? opts.fee : maxFee;

    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (/^\d{6}$/.test(nextPin.trim())) qs.set("pincode", nextPin.trim());
      if (nextQ.trim()) qs.set("q", nextQ.trim());
      if (nextVerified) qs.set("verifiedOnly", "true");
      if (nextFee) qs.set("maxFee", String(nextFee));

      router.replace(`/map${qs.toString() ? `?${qs.toString()}` : ""}`, { scroll: false });

      const res = await fetch(`/api/coachings/map?${qs.toString()}`);
      const json = await res.json();
      if (json?.data) {
        setData(json.data as MapDirectoryResponse);
        if (json.data.items?.[0]) setSelectedId(json.data.items[0].id);
        if (mapRef.current && json.data.center) {
          mapRef.current.flyTo({
            center: [json.data.center.longitude, json.data.center.latitude],
            zoom: json.data.center.zoom || 13.8,
            essential: true,
          });
        }
      }
    } catch {
      // Keep current map view safely
    } finally {
      setLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [pos.coords.longitude, pos.coords.latitude],
            zoom: 14.5,
            essential: true,
          });
        }
      },
      () => {
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  useEffect(() => {
    let cancelled = false;
    let localMap: MapLibreMap | null = null;

    async function initMap() {
      if (!mapContainerRef.current || mapRef.current) return;
      const maplibre = await import("maplibre-gl");
      if (cancelled || !mapContainerRef.current) return;

      localMap = new maplibre.Map({
        container: mapContainerRef.current,
        style: getMapStyleSource("voyager"),
        center: [initialData.center.longitude, initialData.center.latitude],
        zoom: initialData.center.zoom || 13.2,
        minZoom: 3,
        maxZoom: 19,
        attributionControl: { compact: true },
      });

      localMap.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
      mapRef.current = localMap;
      renderMapMarkers(localMap, maplibre, initialData.items, initialData.items[0]?.id || null, markersRef, setSelectedId);
    }

    initMap();
    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [initialData]);

  // Switch map layer style smoothly when user clicks Streets / Minimal / Satellite
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setStyle(getMapStyleSource(mapStyle));
  }, [mapStyle]);

  useEffect(() => {
    if (!mapRef.current) return;
    import("maplibre-gl").then((maplibre) => {
      if (mapRef.current) {
        renderMapMarkers(mapRef.current, maplibre, data.items, selectedId, markersRef, setSelectedId);
      }
    });
  }, [data, selectedId]);

  const focusCoaching = (item: CoachingListItem) => {
    setSelectedId(item.id);
    if (mapRef.current && item.latitude != null && item.longitude != null) {
      mapRef.current.flyTo({
        center: [item.longitude, item.latitude],
        zoom: 15.4,
        essential: true,
      });
    }
  };

  return (
    <div className="pt-16 sm:pt-[72px] h-screen flex flex-col bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 z-30 shadow-xs">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
            className="flex flex-1 flex-wrap sm:flex-nowrap gap-2"
          >
            <input
              type="text"
              maxLength={6}
              value={pincodeInput}
              onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
              placeholder="PIN e.g. 851133"
              aria-label="Filter by 6-digit pincode"
              className="w-32 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-primary-600"
            />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search institute, Physics, JEE, NEET, city..."
              aria-label="Search coaching name or subject"
              className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-primary-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold cursor-pointer"
            >
              {loading ? "Locating..." : "Search Area"}
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locatingGps}
              title="Center map on your current location"
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {locatingGps ? "GPS..." : "Near Me"}
            </button>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => {
                const next = !verifiedOnly;
                setVerifiedOnly(next);
                runSearch({ verified: next });
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                verifiedOnly
                  ? "bg-primary-50 border-primary-400 text-primary-700"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              ✓ Verified Only
            </button>
            <button
              type="button"
              onClick={() => {
                const next = maxFee === 2500 ? undefined : 2500;
                setMaxFee(next);
                runSearch({ fee: next || 0 });
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                maxFee === 2500
                  ? "bg-primary-50 border-primary-400 text-primary-700"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              Under ₹2,500/mo
            </button>
            <button
              type="button"
              onClick={() => setSuggestOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              + Add Missing Coaching
            </button>
          </div>
        </div>
      </div>

      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700">
          {data.total} Coachings near {data.center.city}
        </span>
        <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg">
          {(["split", "map", "list"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setMobileView(mode)}
              className={`px-2.5 py-1 rounded-md capitalize font-semibold ${
                mobileView === mode ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div
          className={`w-full lg:w-[440px] xl:w-[480px] bg-white border-r border-slate-200 overflow-y-auto ${
            mobileView === "map" ? "hidden lg:block" : mobileView === "split" ? "h-1/2 lg:h-full" : "h-full"
          }`}
        >
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-base text-slate-900">
                {data.center.pincode
                  ? `Coachings near PIN ${data.center.pincode}`
                  : `Coachings near ${data.center.city}`}
              </h1>
              <p className="text-xs text-slate-500">
                Showing {data.items.length} of {data.total}{" "}verified &amp; mapped institutes
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSuggestOpen(true)}
              className="text-xs font-semibold text-primary-600 hover:underline cursor-pointer"
            >
              Missing one?
            </button>
          </div>

          {data.items.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-3 text-xl">
                📍
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 mb-1">
                Be the First to Map{" "}
                {pincodeInput ? `PIN ${pincodeInput}` : "This Neighborhood"}!
              </h3>
              <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                Our auditors haven&apos;t published institutes for this exact query yet. Submit any
                local coaching you know and get priority waitlist credit!
              </p>
              <button
                type="button"
                onClick={() => setSuggestOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold cursor-pointer"
              >
                + Add Missing Coaching Here
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.items.map((item) => {
                const isSelected = item.id === selectedId;
                const initial = item.name.charAt(0).toUpperCase() || "C";
                return (
                  <div
                    key={item.id}
                    onClick={() => focusCoaching(item)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? "bg-primary-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex gap-3.5">
                      <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {item.logoUrl || item.imageUrl ? (
                          <img
                            src={item.logoUrl || item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-display font-bold text-lg text-primary-700">
                            {initial}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-display font-bold text-sm text-slate-900 truncate">
                            {item.name}
                          </h2>
                          {item.isVerified && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 flex-shrink-0">
                              ✓ Verified
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 truncate mt-0.5">{item.location}</p>

                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                          <span className="font-semibold text-amber-600">
                            ★ {item.rating.toFixed(1)}
                          </span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="font-semibold text-slate-800">
                            ₹{(item.monthlyFee || 2500).toLocaleString("en-IN")}/mo
                          </span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="text-slate-500">{item.distanceKm} km away</span>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-3">
                          <div className="flex flex-wrap gap-1">
                            {item.subjects.slice(0, 3).map((sub) => (
                              <span
                                key={sub}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-700"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>
                          <Link
                            href={`/coaching/${encodeURIComponent(item.slug || item.id)}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs font-bold text-primary-600 hover:text-primary-700 whitespace-nowrap"
                          >
                            Details &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className={`relative flex-1 bg-slate-200 ${
            mobileView === "list" ? "hidden lg:block" : mobileView === "split" ? "h-1/2 lg:h-full" : "h-full"
          }`}
        >
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Top-left Interactive 3-Style Layer Switcher */}
          <div className="absolute top-3 left-3 z-10 inline-flex p-1 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg gap-1">
            {(
              [
                { id: "voyager", label: "Streets" },
                { id: "osm", label: "OSM Map" },
                { id: "satellite", label: "Satellite" },
              ] as const
            ).map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setMapStyle(layer.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mapStyle === layer.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {layer.label}
              </button>
            ))}
          </div>

          <div className="absolute bottom-4 left-4 right-4 sm:right-auto z-10 flex flex-wrap gap-1.5 pointer-events-none">
            {[
              { label: "851133 Teghra", pin: "851133" },
              { label: "851101 Begusarai", pin: "851101" },
              { label: "800001 Patna", pin: "800001" },
              { label: "110092 Delhi", pin: "110092" },
            ].map((chip) => (
              <button
                key={chip.pin}
                type="button"
                onClick={() => {
                  setPincodeInput(chip.pin);
                  runSearch({ pincode: chip.pin });
                }}
                className="pointer-events-auto px-3 py-1.5 rounded-full bg-white/95 hover:bg-white border border-slate-200 shadow-md text-[11px] font-semibold text-slate-800 cursor-pointer"
              >
                📍 {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <MissingCoachingModal
        key={`${suggestOpen}-${pincodeInput}-${data.center.city}`}
        open={suggestOpen}
        initialPincode={pincodeInput || data.center.pincode || ""}
        initialCity={data.center.city}
        onClose={() => setSuggestOpen(false)}
      />
    </div>
  );
}
