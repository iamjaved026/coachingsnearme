"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CoachingsNearMe App Error]", error?.digest || error?.message);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-dark text-white overflow-hidden relative px-6 py-16">
      <div className="absolute inset-0 mesh-gradient-dark opacity-70 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-primary-500/12 rounded-full blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 max-w-xl w-full rounded-3xl bg-white/[0.04] border border-white/12 p-8 sm:p-10 text-center backdrop-blur-xl shadow-2xl"
      >
        <div className="w-16 h-16 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg mx-auto mb-6 overflow-hidden">
          <img
            src="/icon-192x192.png"
            alt="CoachingsNearMe"
            className="w-full h-full object-cover rounded-xl"
          />
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-4">
          Temporary Glitch Detected
        </span>

        <h1 className="font-display font-bold text-2xl sm:text-4xl text-white tracking-tight mb-3">
          Something hit a snag loading this page.
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-7">
          Our servers may be refreshing coaching directory data. You can retry instantly or browse
          institutes directly on our live map.
        </p>

        {error?.digest && (
          <p className="text-[11px] font-mono text-slate-500 mb-6">
            Reference ID: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm transition-all shadow-lg cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/map"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-all"
          >
            Explore Map Directory
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl text-slate-300 hover:text-white font-semibold text-sm transition-all"
          >
            Home
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
