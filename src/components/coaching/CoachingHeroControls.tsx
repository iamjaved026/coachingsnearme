"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookmarkIcon,
  CloseIcon,
  CompareIcon,
  PhotoLibraryIcon,
  ShareIcon,
} from "./CoachingProfileIcons";

const SAVED_KEY = "cnm_saved_coachings_v1";
const COMPARE_KEY = "cnm_compare_coachings_v1";

export interface CompareInstituteSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  feeLabel: string;
  rating: string;
  mode?: string;
}

function readCompareList(): CompareInstituteSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCompareList(next: CompareInstituteSummary[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("cnm:compare-updated"));
}

export function toggleCompareInstitute(item: CompareInstituteSummary) {
  const cur = readCompareList();
  const idx = cur.findIndex((i) => i.id === item.id);
  if (idx >= 0) {
    cur.splice(idx, 1);
  } else if (cur.length < 3) {
    cur.push(item);
  } else {
    cur.shift();
    cur.push(item);
  }
  writeCompareList(cur);
}

export function CoachingUtilityBar({
  coaching,
  canonicalUrl,
}: {
  coaching: CompareInstituteSummary;
  canonicalUrl: string;
}) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inCompare, setInCompare] = useState(false);

  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(SAVED_KEY);
      const savedArr: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      setSaved(savedArr.includes(coaching.id));
    } catch {
      // ignore storage errors
    }
    const syncCompare = () => {
      setInCompare(readCompareList().some((c) => c.id === coaching.id));
    };
    syncCompare();
    window.addEventListener("cnm:compare-updated", syncCompare);
    return () => window.removeEventListener("cnm:compare-updated", syncCompare);
  }, [coaching.id]);

  const onToggleSave = () => {
    try {
      const savedRaw = window.localStorage.getItem(SAVED_KEY);
      const savedArr: string[] = savedRaw ? JSON.parse(savedRaw) : [];
      const next = saved
        ? savedArr.filter((id) => id !== coaching.id)
        : Array.from(new Set([...savedArr, coaching.id]));
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      setSaved(!saved);
    } catch {
      setSaved(!saved);
    }
  };

  const onShare = async () => {
    const shareText = `Check out ${coaching.name} (${coaching.city}) on CoachingsNearMe\n${canonicalUrl}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${coaching.name} | CoachingsNearMe`,
          text: shareText,
          url: canonicalUrl,
        });
        return;
      } catch {
        // fallback clipboard
      }
    }
    await navigator.clipboard.writeText(canonicalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={saved}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[12px] font-semibold transition-colors cursor-pointer ${
          saved
            ? "bg-[#DBEAFE] border-[#93C5FD] text-[#1E3A8A]"
            : "bg-white border-[#CBD5E1] text-[#0B1C30] hover:bg-[#F1F5F9]"
        }`}
      >
        <BookmarkIcon filled={saved} className="w-4 h-4" />
        <span>{saved ? "Saved" : "Save"}</span>
      </button>

      <button
        type="button"
        onClick={onShare}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-[#CBD5E1] text-[#0B1C30] hover:bg-[#F1F5F9] text-[12px] font-semibold transition-colors cursor-pointer"
      >
        <ShareIcon className="w-4 h-4" />
        <span>{copied ? "Link Copied" : "Share"}</span>
      </button>

      <button
        type="button"
        onClick={() => toggleCompareInstitute(coaching)}
        aria-pressed={inCompare}
        className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[12px] font-semibold transition-colors cursor-pointer ${
          inCompare
            ? "bg-[#00142F] border-[#00142F] text-white"
            : "bg-white border-[#CBD5E1] text-[#0B1C30] hover:bg-[#F1F5F9]"
        }`}
      >
        <CompareIcon className="w-4 h-4" />
        <span>{inCompare ? "Added to Compare" : "Compare"}</span>
      </button>
    </div>
  );
}

export function HeroGalleryButton({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("cnm:open-lightbox", { detail: { index: 0 } }))}
      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/95 border border-[#CBD5E1] text-[#00142F] hover:bg-[#F1F5F9] text-[12px] font-semibold tabular-nums transition-colors cursor-pointer"
    >
      <PhotoLibraryIcon className="w-4 h-4" />
      <span>View all {count} {count === 1 ? "photo" : "photos"}</span>
    </button>
  );
}

export function ExpandableAboutText({ text, fallback }: { text: string; fallback: string }) {
  const [expanded, setExpanded] = useState(false);
  const full = (text || "").trim() || fallback;
  const shouldCollapse = full.length > 230;
  const display = shouldCollapse && !expanded ? `${full.slice(0, 225).trimEnd()}…` : full;

  return (
    <div className="flex flex-col gap-2 max-w-prose">
      <p className="font-cnm-body text-[14.5px] leading-[23px] text-[#475569]">{display}</p>
      {shouldCollapse && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1 font-semibold text-[13.5px] text-[#1D4ED8] hover:text-[#0F294A] cursor-pointer"
          >
            <span>{expanded ? "Show less" : "Read more"}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function CompareItemButton({ item }: { item: CompareInstituteSummary }) {
  const [selected, setSelected] = useState(false);

  useEffect(() => {
    const sync = () => setSelected(readCompareList().some((c) => c.id === item.id));
    sync();
    window.addEventListener("cnm:compare-updated", sync);
    return () => window.removeEventListener("cnm:compare-updated", sync);
  }, [item.id]);

  return (
    <button
      type="button"
      onClick={() => toggleCompareInstitute(item)}
      className={`text-[12px] font-semibold transition-colors cursor-pointer ${
        selected ? "text-[#1D4ED8]" : "text-[#475569] hover:text-[#1D4ED8]"
      }`}
    >
      {selected ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}

export function OpenTrustActionButton({
  mode,
  label,
  className = "",
}: {
  mode: "claim" | "report" | "review" | "qr";
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("cnm:open-trust-modal", { detail: { mode } }))}
      className={className}
    >
      {label}
    </button>
  );
}

export function CoachingCompareFloatingBar() {
  const [list, setList] = useState<CompareInstituteSummary[]>([]);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    const sync = () => setList(readCompareList());
    sync();
    window.addEventListener("cnm:compare-updated", sync);
    return () => window.removeEventListener("cnm:compare-updated", sync);
  }, []);

  if (list.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-2xl bg-[#00142F] text-white rounded-lg px-4 py-3 flex items-center justify-between gap-4 border border-[#334155] shadow-lg">
        <div className="flex items-center gap-2 min-w-0">
          <CompareIcon className="w-5 h-5 shrink-0 text-[#B0C8F1]" />
          <span className="text-xs sm:text-sm font-semibold truncate">
            {list.map((i) => i.name).join(" vs ")}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => writeCompareList([])}
            className="text-xs font-semibold text-[#D5E3FF] hover:text-white cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="px-3 py-1.5 rounded bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
          >
            Compare Now ({list.length})
          </button>
        </div>
      </div>

      {openModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare coaching institutes"
          className="fixed inset-0 z-[85] bg-[#00142F]/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#CBD5E1] rounded-xl max-w-2xl w-full p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-cnm-display text-xl text-[#00142F]">Institute Comparison</h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                aria-label="Close comparison"
                className="w-8 h-8 rounded hover:bg-[#F1F5F9] flex items-center justify-center text-[#0B1C30] cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto border border-[#CBD5E1] rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#F1F5F9] border-b border-[#CBD5E1] text-xs uppercase text-[#475569]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Institute</th>
                    <th className="px-4 py-3 font-semibold">Location</th>
                    <th className="px-4 py-3 font-semibold">Score</th>
                    <th className="px-4 py-3 font-semibold text-right">Starting Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1]">
                  {list.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-semibold text-[#00142F]">
                        <Link
                          href={`/coaching/${encodeURIComponent(c.slug)}`}
                          onClick={() => setOpenModal(false)}
                          className="hover:text-[#1D4ED8] underline-offset-2 hover:underline"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[#475569]">{c.city}</td>
                      <td className="px-4 py-3 font-semibold text-[#B45309] tabular-nums">★ {c.rating}</td>
                      <td className="px-4 py-3 font-semibold text-[#1D4ED8] text-right tabular-nums">{c.feeLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  writeCompareList([]);
                  setOpenModal(false);
                }}
                className="px-4 py-2 rounded border border-[#CBD5E1] text-[#0B1C30] text-xs font-semibold cursor-pointer"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="px-4 py-2 rounded bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
