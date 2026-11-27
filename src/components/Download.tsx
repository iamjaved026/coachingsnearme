"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
import { siteConfig } from "@/config/site";

export default function Download() {
  return (
    <section id="download" className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 mesh-gradient" />

      <div className="relative section-container">
        <div className="relative bg-gradient-to-br from-primary-700 via-primary-800 to-slate-900 rounded-[2rem] sm:rounded-[2.5rem] p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl">
          <div className="relative grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <AnimatedSection>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 mb-6">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
                <span className="text-xs font-medium text-primary-100">
                  Public Release: {siteConfig.launchWindow}
                </span>
              </div>

              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight mb-5 leading-[1.15]">
                Start Discovering Coachings
                <br className="hidden sm:block" />
                <span className="text-primary-200">in Teghra &amp; Across Bihar.</span>
              </h2>
              <p className="text-base text-primary-100/80 leading-relaxed mb-8 max-w-md">
                Search real coaching institutes right now on our web map or claim your Early Access
                Boarding Pass ahead of our {siteConfig.launchWindow} public Android release.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <Link
                  href="/early-access"
                  className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-white rounded-2xl text-primary-700 font-semibold shadow-lg hover:shadow-xl transition-all text-[15px]"
                >
                  Request Early Access Pass &rarr;
                </Link>
                <Link
                  href="/map"
                  className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-white/10 border border-white/20 rounded-2xl text-white font-semibold hover:bg-white/15 transition-all text-[15px]"
                >
                  Open Interactive Map
                </Link>
              </div>

              <div className="flex items-center gap-4 text-sm text-primary-100/60">
                <span>Private &amp; secure</span>
                <span>•</span>
                <span>Free for students</span>
                <span>•</span>
                <span>No paid rankings</span>
              </div>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={0.2} className="flex justify-center">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-white/8 border border-white/15 rounded-2xl sm:rounded-3xl p-6 sm:p-8 backdrop-blur-sm w-full max-w-sm"
              >
                <h4 className="font-display font-bold text-lg text-white mb-1">
                  Rollout Wave Schedule
                </h4>
                <p className="text-xs text-primary-200/80 mb-6">
                  Targeted cities through {siteConfig.launchWindow}
                </p>

                <div className="space-y-3.5">
                  {[
                    { city: "Teghra, Bihar (851133)", status: "Field Mapping Live", active: true, icon: "🟢" },
                    { city: "Begusarai District", status: "Beta Onboarding", active: false, icon: "🔵" },
                    { city: "Patna & Gaya Hubs", status: "Early March 2027", active: false, icon: "🚀" },
                    { city: "Kota, Delhi & Pan-India", status: "Public Directory Open", active: false, icon: "🌍" },
                  ].map((item) => (
                    <div
                      key={item.city}
                      className={`flex items-center gap-4 p-3.5 rounded-xl ${
                        item.active
                          ? "bg-emerald-500/15 border border-emerald-400/30"
                          : "bg-white/5 border border-white/10"
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-white">{item.city}</p>
                        <p className={`text-xs ${item.active ? "text-emerald-300" : "text-white/60"}`}>
                          {item.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatedSection>
          </div>
        </div>
      </div>
    </section>
  );
}
