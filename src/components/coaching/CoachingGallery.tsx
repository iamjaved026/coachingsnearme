"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CoachingGalleryItem } from "@/lib/api";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./CoachingProfileIcons";

interface CoachingGalleryProps {
  coachingName: string;
  items: CoachingGalleryItem[];
}

function normalizeCategoryBucket(item: CoachingGalleryItem): { key: string; label: string } {
  const cat = (item.category || "photo").toLowerCase();
  const cap = (item.caption || "").toLowerCase();
  if (cat === "banner" || cat === "signboard") return { key: "campus", label: "Campus" };
  if (cat === "classroom" || cap.includes("classroom") || cap.includes("board")) {
    return { key: "classroom", label: "Classroom" };
  }
  if (cat === "logo") return { key: "logo", label: "Identity" };
  return { key: "gallery", label: "Photos" };
}

export default function CoachingGallery({ coachingName, items }: CoachingGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const buckets = useMemo(() => {
    const counts = new Map<string, { key: string; label: string; count: number }>();
    items.forEach((it) => {
      const b = normalizeCategoryBucket(it);
      const cur = counts.get(b.key);
      counts.set(b.key, { key: b.key, label: b.label, count: (cur?.count || 0) + 1 });
    });
    return Array.from(counts.values());
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return items;
    return items.filter((it) => normalizeCategoryBucket(it).key === selectedCategory);
  }, [items, selectedCategory]);

  const count = items.length;
  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((cur) => (cur === null ? null : (cur - 1 + count) % count));
  }, [count]);
  const next = useCallback(() => {
    if (count === 0) return;
    setActiveIndex((cur) => (cur === null ? null : (cur + 1) % count));
  }, [count]);

  useEffect(() => {
    const onOpenEvent = (e: Event) => {
      const custom = e as CustomEvent<{ index?: number }>;
      const targetIdx = typeof custom.detail?.index === "number" ? custom.detail.index : 0;
      if (items.length > 0) {
        setActiveIndex(Math.max(0, Math.min(items.length - 1, targetIdx)));
      }
    };
    window.addEventListener("cnm:open-lightbox", onOpenEvent);
    return () => window.removeEventListener("cnm:open-lightbox", onOpenEvent);
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, prev, next]);

  if (count === 0) return null;

  const activeItem = activeIndex !== null ? items[activeIndex] : null;
  const showFeatureTile = filteredItems.length >= 3;

  return (
    <>
      <section
        id="gallery"
        aria-label="Campus and classroom gallery"
        className="bg-white border border-[#CBD5E1] rounded-xl p-4 sm:p-6 flex flex-col gap-4"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-cnm-display text-[20px] sm:text-[22px] text-[#00142F] leading-tight">
              Campus &amp; Classroom Gallery
            </h2>
            <p className="font-cnm-body text-[13.5px] text-[#475569] mt-0.5">
              Authentic photographs uploaded for {coachingName}. Tap any photo to zoom.
            </p>
          </div>

          {buckets.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Gallery categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1 rounded text-[12px] font-semibold transition-colors duration-150 cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-[#00142F] text-white"
                    : "bg-[#F1F5F9] text-[#475569] hover:text-[#00142F]"
                }`}
              >
                All ({count})
              </button>
              {buckets.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === b.key}
                  onClick={() => setSelectedCategory(b.key)}
                  className={`px-3 py-1 rounded text-[12px] font-semibold transition-colors duration-150 cursor-pointer ${
                    selectedCategory === b.key
                      ? "bg-[#00142F] text-white"
                      : "bg-[#F1F5F9] text-[#475569] hover:text-[#00142F]"
                  }`}
                >
                  {b.label} ({b.count})
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Desktop & Tablet Editorial Bento Grid */}
        <div className="hidden sm:grid sm:grid-cols-3 gap-3">
          {filteredItems.map((item, fIdx) => {
            const masterIdx = items.findIndex((x) => x.id === item.id && x.url === item.url);
            const openIdx = masterIdx >= 0 ? masterIdx : fIdx;
            const isHeroTile = showFeatureTile && fIdx === 0;
            return (
              <button
                key={item.id || `${item.url}-${fIdx}`}
                type="button"
                onClick={() => setActiveIndex(openIdx)}
                aria-label={`View ${item.caption || `${coachingName} photo ${openIdx + 1}`}`}
                className={`group relative overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] ${
                  isHeroTile ? "sm:col-span-2 sm:row-span-2 aspect-[4/3] sm:aspect-auto sm:min-h-[260px]" : "aspect-[4/3]"
                }`}
              >
                <img
                  src={item.url}
                  alt={item.caption || `${coachingName} ${item.category || "campus"} view`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transition-none"
                />
              </button>
            );
          })}
        </div>

        {/* Mobile Compact 2x2 Grid with +N More Overflow */}
        <div className="grid grid-cols-2 gap-2 sm:hidden">
          {filteredItems.slice(0, 4).map((item, fIdx) => {
            const masterIdx = items.findIndex((x) => x.id === item.id && x.url === item.url);
            const openIdx = masterIdx >= 0 ? masterIdx : fIdx;
            const hasMoreOverlay = fIdx === 3 && filteredItems.length > 4;
            return (
              <button
                key={item.id || `${item.url}-m-${fIdx}`}
                type="button"
                onClick={() => setActiveIndex(openIdx)}
                aria-label={`View ${item.caption || `${coachingName} photo ${openIdx + 1}`}`}
                className="relative rounded-lg overflow-hidden border border-[#CBD5E1] bg-[#F1F5F9] aspect-[4/3] cursor-pointer"
              >
                <img
                  src={item.url}
                  alt={item.caption || `${coachingName} campus photo`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                {hasMoreOverlay && (
                  <span className="absolute inset-0 bg-[#00142F]/65 text-white flex items-center justify-center font-semibold text-sm tabular-nums">
                    +{filteredItems.length - 4} more
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Deep Navy Lightbox Dialog */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${coachingName} photo viewer`}
          className="fixed inset-0 z-[80] bg-[#00142F]/95 text-white flex flex-col justify-between p-4 sm:p-8"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartX.current;
            const end = e.changedTouches[0]?.clientX ?? null;
            if (start !== null && end !== null) {
              const delta = end - start;
              if (delta > 48) prev();
              if (delta < -48) next();
            }
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-cnm-mono text-sm font-medium text-[#D5E3FF] tabular-nums">
              {activeIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Close gallery"
              className="w-10 h-10 rounded-full bg-[#0F294A] hover:bg-[#1D4ED8] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center gap-3 sm:gap-6 my-4 min-h-0">
            {count > 1 && (
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="hidden sm:flex w-11 h-11 rounded-full bg-[#0F294A] hover:bg-[#1D4ED8] text-white items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
            )}
            <img
              src={activeItem.url}
              alt={activeItem.caption || coachingName}
              className="max-h-[75vh] max-w-full sm:max-w-[80vw] rounded-lg object-contain select-none"
            />
            {count > 1 && (
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="hidden sm:flex w-11 h-11 rounded-full bg-[#0F294A] hover:bg-[#1D4ED8] text-white items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ChevronRightIcon className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="text-center text-sm text-[#D5E3FF] max-w-2xl">
              {activeItem.caption || coachingName}
            </div>
            {count > 1 && (
              <div className="flex sm:hidden items-center justify-between gap-4 w-full max-w-xs">
                <button
                  type="button"
                  onClick={prev}
                  className="px-4 py-2 rounded bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="px-4 py-2 rounded bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
