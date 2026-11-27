"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { siteConfig } from "@/config/site";

export default function Hero() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      router.push("/map");
      return;
    }
    if (/^\d{6}$/.test(q)) {
      router.push(`/map?pincode=${encodeURIComponent(q)}`);
      return;
    }
    router.push(`/map?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="relative min-h-[94vh] flex items-center pt-24 pb-16 overflow-hidden">
      {/* Subtle architectural background */}
      <div className="absolute inset-0 mesh-gradient pointer-events-none" />
      <div className="absolute top-20 right-[10%] w-[520px] h-[520px] bg-primary-400/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative section-container w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left Content + Live Pincode / Directory Search */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary-200/80 mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-primary-800 tracking-wide">
                Public Launch: {siteConfig.launchWindow} &bull; Teghra Mapping Live
              </span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.35rem] tracking-tight text-slate-900 leading-[1.09] mb-5">
              Find Verified Coachings{" "}
              <span className="text-gradient">On Your Neighborhood Map.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7">
              Search real local coaching institutes by <strong>6-digit pincode</strong>, compare
              transparent tuition fees &amp; batches, and organize homework &amp; study notes in one
              student-first ecosystem.
            </p>

            {/* Instant Directory / Pincode Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white border border-slate-200 shadow-premium mb-4"
            >
              <div className="relative flex-1 flex items-center">
                <svg
                  className="w-5 h-5 text-slate-400 ml-3 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter pincode (851133), city, JEE, NEET, or coaching..."
                  aria-label="Search coaching by pincode, subject, or name"
                  className="w-full px-3 py-3 text-sm text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                Explore Map
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </form>

            {/* Quick Local Pincode Chips */}
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <span className="text-xs text-slate-500 font-medium">Jump to map:</span>
              {[
                { label: "851133 Teghra", href: "/map?pincode=851133" },
                { label: "851101 Begusarai", href: "/map?pincode=851101" },
                { label: "800001 Patna", href: "/map?pincode=800001" },
                { label: "110092 Delhi", href: "/map?pincode=110092" },
              ].map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-primary-50 border border-slate-200 hover:border-primary-300 text-xs font-medium text-slate-700 hover:text-primary-700 transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            {/* Secondary Action Row */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/early-access"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-all shadow-md"
              >
                Reserve Early Access Pass
              </Link>
              <Link
                href="/map?action=suggest"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-sm transition-all"
              >
                + List a Missing Coaching
              </Link>
            </div>
          </motion.div>

          {/* Right Phone Showcases */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative flex justify-center items-center min-h-[420px] sm:min-h-[500px] lg:min-h-[560px]"
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-72 h-72 bg-primary-400/12 rounded-full blur-[80px] animate-pulse-glow" />
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-20"
            >
              <div className="phone-frame w-[200px] sm:w-[240px] lg:w-[260px] aspect-[9/19.5] bg-white relative">
                <Image
                  src="/app-home.png"
                  alt="CoachingsNearMe Home Screen"
                  fill
                  sizes="(max-width: 640px) 200px, (max-width: 1024px) 240px, 260px"
                  className="object-cover"
                  priority
                />
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute z-10 left-0 sm:left-2 lg:left-0 top-10 sm:top-12"
            >
              <div className="phone-frame w-[150px] sm:w-[180px] lg:w-[200px] aspect-[9/19.5] bg-white opacity-80 -rotate-6 relative">
                <Image
                  src="/app-search.png"
                  alt="CoachingsNearMe Pincode Search"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute z-10 right-0 sm:right-2 lg:right-0 top-8 sm:top-10"
            >
              <div className="phone-frame w-[150px] sm:w-[180px] lg:w-[200px] aspect-[9/19.5] bg-white opacity-80 rotate-6 relative">
                <Image
                  src="/app-batch.png"
                  alt="CoachingsNearMe Batch Workspace"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent pointer-events-none" />
    </section>
  );
}
