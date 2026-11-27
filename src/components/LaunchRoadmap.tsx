"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AnimatedSection from "./AnimatedSection";
import { siteConfig } from "@/config/site";

type AudienceTab = "students" | "institutes";

const LAUNCH_DATE_MS = new Date(siteConfig.launchDateIso).getTime();

const roadmapStages = [
  {
    phase: "Phase 1 • Active Now",
    title: "Teghra & Begusarai Field Verification",
    detail: "On-ground ATLAS auditors verifying coordinates, fees, batches, and signage across 851xxx.",
    status: "live",
  },
  {
    phase: "Phase 2 • Jan – Feb 2027",
    title: "Closed Beta & Institute Claiming",
    detail: "Priority waitlist members unlock interactive batch workspaces and institute owners claim profiles.",
    status: "next",
  },
  {
    phase: "Phase 3 • Early March 2027",
    title: "Public Launch Across Bihar & Hubs",
    detail: "Full Android & Web release in Teghra, Begusarai, Patna, Gaya & coaching hubs across India.",
    status: "launch",
  },
  {
    phase: "Phase 4 • Late 2027",
    title: "Pan-India Coaching Infrastructure",
    detail: "Smart attendance, fee ledgers, verified alumni reviews, and Pan-India student discovery.",
    status: "future",
  },
];

const studentPillars = [
  { title: "Pincode Radar Search", desc: "Type any 6-digit PIN like 851133 or 800001 to zoom live into neighborhood coachings." },
  { title: "Verified Student Reviews", desc: "No fake 5-star marketing—ratings tied to real attending learners & transparent metrics." },
  { title: "Unified Batch Workspace", desc: "Notes, homework deadlines, class recordings & teacher alerts in one clean feed." },
  { title: "Fee & Batch Clarity", desc: "Compare monthly tuition fees, seats remaining, and batch schedules before visiting." },
];

const institutePillars = [
  { title: "Verified Institute Profile", desc: "Get an official Trust Shield, QR Desk Standee & Google-indexed public coaching page." },
  { title: "Direct Student Inquiries", desc: "Capture local demo bookings and batch inquiries without middlemen commissions." },
  { title: "Zero WhatsApp Chaos", desc: "Organize batches, attendance, announcements, and PDF notes cleanly by course." },
  { title: "Free Digital Presence", desc: "Put local teachers and town academies on the digital map alongside national brands." },
];

export default function LaunchRoadmap() {
  const [audience, setAudience] = useState<AudienceTab>("students");
  const [countdown, setCountdown] = useState({ days: 98, hours: 6, mins: 15 });

  useEffect(() => {
    const compute = () => {
      const diff = Math.max(0, LAUNCH_DATE_MS - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setCountdown({ days, hours, mins });
    };
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, []);

  const items = audience === "students" ? studentPillars : institutePillars;

  return (
    <section id="roadmap" className="relative py-20 lg:py-28 bg-slate-50 border-y border-slate-200/70 overflow-hidden">
      <div className="section-container">
        {/* Top Countdown & Launch Banner */}
        <AnimatedSection className="mb-14">
          <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-primary-950 p-7 sm:p-10 lg:p-12 text-white shadow-2xl border border-white/10">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide uppercase mb-4">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Public Launch Target: Early March 2027
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight mb-3 leading-tight">
                  From Ground-Truth Mapping to{" "}
                  <span className="text-primary-400">Early March 2027 Launch</span>
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                  We aren&apos;t launching an empty database. Our field team is physically mapping
                  coaching institutes right now so every pin, batch fee, and review works from Day 1.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4">
                <div className="grid grid-cols-3 gap-3 w-full sm:w-auto">
                  {[
                    { value: countdown.days, label: "Days" },
                    { value: countdown.hours, label: "Hours" },
                    { value: countdown.mins, label: "Mins" },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="rounded-2xl bg-white/8 border border-white/10 px-4 py-3 text-center min-w-[78px]"
                    >
                      <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                        {String(box.value).padStart(2, "0")}
                      </div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                        {box.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/early-access"
                    className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold transition-all shadow-lg shadow-primary-600/30"
                  >
                    Reserve Waitlist Ticket &rarr;
                  </Link>
                  <Link
                    href="/map"
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition-all"
                  >
                    Explore Live Map
                  </Link>
                </div>
              </div>
            </div>

            {/* 4-Stage Horizontal Timeline */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/10">
              {roadmapStages.map((st) => (
                <div
                  key={st.phase}
                  className={`rounded-2xl p-4 border ${
                    st.status === "live"
                      ? "bg-emerald-500/10 border-emerald-400/30"
                      : st.status === "launch"
                      ? "bg-primary-500/15 border-primary-400/35"
                      : "bg-white/[0.04] border-white/10"
                  }`}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-primary-300 mb-1">
                    {st.phase}
                  </div>
                  <h3 className="font-display font-semibold text-sm text-white mb-1.5">
                    {st.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{st.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* Interactive Dual-Sided Ecosystem Showcase */}
        <AnimatedSection>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold tracking-wide uppercase mb-3">
                Built For Both Sides Of Education
              </span>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                One Operating System. Zero Middlemen.
              </h3>
            </div>

            <div className="inline-flex p-1 rounded-2xl bg-white border border-slate-200 shadow-sm self-start">
              <button
                type="button"
                onClick={() => setAudience("students")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  audience === "students"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                For Students &amp; Parents
              </button>
              <button
                type="button"
                onClick={() => setAudience("institutes")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  audience === "institutes"
                    ? "bg-primary-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                For Coachings &amp; Teachers
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-primary-200 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center font-bold text-sm mb-4">
                  ✓
                </div>
                <h4 className="font-display font-bold text-base text-slate-900 mb-2">
                  {item.title}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
