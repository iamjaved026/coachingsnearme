"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig } from "@/config/site";

export default function Navbar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkText = theme === "light" || scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "glass border-b border-slate-200/70 shadow-sm"
            : theme === "dark"
            ? "bg-slate-950/60 backdrop-blur-md border-b border-white/5"
            : "bg-white/75 backdrop-blur-md border-b border-slate-100/80"
        }`}
      >
        <nav className="section-container h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-sm border border-slate-200/60 bg-white">
              <Image src="/icon.png" alt="CoachingsNearMe" fill sizes="36px" className="object-cover" />
            </div>
            <div className="flex flex-col">
              <span
                className={`font-display font-bold text-base sm:text-lg tracking-tight leading-none ${
                  isDarkText ? "text-slate-900" : "text-white"
                }`}
              >
                {siteConfig.name}
              </span>
              <span
                className={`text-[10px] font-medium tracking-wide ${
                  isDarkText ? "text-primary-600" : "text-primary-300"
                }`}
              >
                Coaching Directory &amp; OS
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-colors ${
                  item.href === "/map"
                    ? isDarkText
                      ? "bg-primary-50 text-primary-700 font-semibold"
                      : "bg-primary-500/20 text-primary-200 font-semibold"
                    : isDarkText
                    ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
            <Link
              href="/map?action=suggest"
              className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-all ${
                isDarkText
                  ? "border-slate-200 text-slate-700 hover:bg-slate-50"
                  : "border-white/15 text-white hover:bg-white/10"
              }`}
            >
              + Add Institute
            </Link>
            <Link
              href="/early-access"
              className="px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-[13.5px] font-semibold shadow-sm transition-all"
            >
              {siteConfig.cta.primary}
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-xl hover:bg-black/5"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span
                className={`block h-0.5 rounded-full transition-all duration-300 origin-center ${
                  isDarkText ? "bg-slate-900" : "bg-white"
                } ${mobileOpen ? "rotate-45 translate-y-[7px]" : ""}`}
              />
              <span
                className={`block h-0.5 rounded-full transition-all duration-300 ${
                  isDarkText ? "bg-slate-900" : "bg-white"
                } ${mobileOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`block h-0.5 rounded-full transition-all duration-300 origin-center ${
                  isDarkText ? "bg-slate-900" : "bg-white"
                } ${mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""}`}
              />
            </div>
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-72 max-w-[82vw] bg-white shadow-2xl p-5 pt-20 flex flex-col gap-1"
            >
              {siteConfig.navigation.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 text-[15px] font-medium text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                <Link
                  href="/map?action=suggest"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 text-center text-sm font-semibold text-slate-800 border border-slate-200 rounded-xl"
                >
                  + Add Missing Coaching
                </Link>
                <Link
                  href="/early-access"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 text-center text-sm font-semibold text-white bg-primary-600 rounded-xl shadow-md"
                >
                  {siteConfig.cta.primary}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
