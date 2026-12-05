"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CoachingGalleryItem } from "@/lib/api";

interface CoachingGalleryProps {
  coachingName: string;
  items: CoachingGalleryItem[];
}

export default function CoachingGallery({ coachingName, items }: CoachingGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const count = items.length;
  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((cur) => (cur === null ? null : (cur - 1 + count) % count));
  }, [count]);
  const next = useCallback(() => {
    setActiveIndex((cur) => (cur === null ? null : (cur + 1) % count));
  }, [count]);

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

  return (
    <>
      <section
        aria-label="Campus and classroom gallery"
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">
              Campus &amp; Classroom Gallery
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Verified photos from {coachingName}. Tap any photo to inspect full screen.
            </p>
          </div>
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: "#4C1D95" }}
          >
            {count} {count === 1 ? "Photo" : "Photos"}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((item, idx) => (
            <button
              key={item.id || `${item.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${item.caption || item.category || `photo ${idx + 1}`}`}
              className="group relative aspect-[4/3] min-h-[44px] w-full overflow-hidden rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4C1D95] text-left transition-transform duration-200 motion-reduce:transition-none hover:scale-[1.01]"
              style={{ backgroundColor: "#F4F4F8" }}
            >
              <img
                src={item.url}
                alt={item.caption || `${coachingName} ${item.category || "campus"} photo`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent p-2.5">
                <span
                  className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-950"
                  style={{ backgroundColor: "#F59E0B" }}
                >
                  {(item.category || "photo").replace(/_/g, " ")}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${coachingName} photo viewer`}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950/95 text-white p-4 sm:p-6"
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
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {activeIndex + 1} / {count} &bull; {(activeItem.category || "photo").replace(/_/g, " ")}
              </div>
              <div className="text-sm font-semibold text-white truncate">
                {activeItem.caption || coachingName}
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close photo viewer"
              className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white flex items-center justify-center"
            >
              Close ✕
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center my-4 min-h-0">
            <img
              src={activeItem.url}
              alt={activeItem.caption || coachingName}
              className="max-h-full max-w-full rounded-xl object-contain select-none"
            />
          </div>

          {count > 1 && (
            <div className="flex items-center justify-between gap-3 max-w-md w-full mx-auto">
              <button
                type="button"
                onClick={prev}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white"
              >
                &larr; Prev
              </button>
              <div className="flex items-center gap-1.5 overflow-x-auto px-2">
                {items.map((it, idx) => (
                  <button
                    key={it.id || idx}
                    type="button"
                    aria-label={`Jump to photo ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2.5 rounded-full transition-all motion-reduce:transition-none ${
                      idx === activeIndex ? "w-6 bg-amber-400" : "w-2.5 bg-white/40"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white"
              >
                Next &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
