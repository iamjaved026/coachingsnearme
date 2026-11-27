"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { siteConfig } from "@/config/site";
import { motion, AnimatePresence } from "framer-motion";
import type { EarlyAccessTicketResponse } from "@/lib/api";

type UserRole = "student" | "coaching" | "teacher" | "parent";

const featureSets: Record<UserRole, string[]> = {
  student: [
    "Honest Student Reviews",
    "Pincode Map Discovery",
    "Batch Notes & Homework",
    "Fee Transparency & Comparison",
    "Direct Teacher Chat",
    "Test Series Alerts",
  ],
  coaching: [
    "Verified Profile & QR Standee",
    "Direct Student Inquiries",
    "Batch Workspace & Attendance",
    "Fee Schedule Transparency",
    "Zero WhatsApp Group Chaos",
    "Student Progress Analytics",
  ],
  teacher: [
    "Nearby Teaching Discovery",
    "Digital Notes & Homework Sharing",
    "Timetable & Batch Management",
    "Direct Parent-Teacher Updates",
  ],
  parent: [
    "Verified Institutes & Safety",
    "Attendance & Class Alerts",
    "Transparent Tuition Fees",
    "Verified Local Reviews",
  ],
};

export default function EarlyAccessPage() {
  const [role, setRole] = useState<UserRole>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [cityInfo, setCityInfo] = useState<{ city: string; district: string; state: string } | null>(null);
  const [instituteName, setInstituteName] = useState("");
  const [studentBatchSize, setStudentBatchSize] = useState("50-200 students");
  const [subjectsText, setSubjectsText] = useState("JEE / NEET / Board Exams");
  const [preferredFeatures, setPreferredFeatures] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState(""); // Honeypot
  const openedAtRef = useRef<number>(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [ticket, setTicket] = useState<EarlyAccessTicketResponse | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref")?.trim().toUpperCase() || "";
    const pin = params.get("pincode")?.trim() || "";
    const timer = setTimeout(() => {
      if (ref) setReferralCode(ref);
      if (/^\d{6}$/.test(pin)) setPincode(pin);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Auto-resolve city/wave live when 6 digits entered
  useEffect(() => {
    if (!/^\d{6}$/.test(pincode)) return;
    let cancelled = false;
    fetch(`/api/pincodes?pincode=${pincode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.data) {
          setCityInfo({
            city: json.data.city || "",
            district: json.data.district || "",
            state: json.data.state || "",
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pincode]);

  const toggleFeature = (feat: string) => {
    setPreferredFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Please enter a valid email address for your priority ticket.");
      return;
    }
    if (pincode && !/^\d{6}$/.test(pincode)) {
      setErrorMsg("Please enter a valid 6-digit Indian postal pincode.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          role,
          pincode: pincode.trim() || null,
          city: cityInfo?.city || null,
          district: cityInfo?.district || null,
          state: cityInfo?.state || null,
          targetExamOrSubjects: subjectsText
            .split(/[,/]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8),
          instituteName: instituteName.trim() || null,
          studentBatchSize: role === "coaching" ? studentBatchSize : null,
          preferredFeatures,
          message: message.trim() || null,
          referralCode: referralCode.trim() || null,
          source: "early_access_page",
          websiteUrl,
          formOpenedAtMs: openedAtRef.current,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        setErrorMsg(
          json?.error?.message || "Could not process your early access request. Please retry."
        );
        return;
      }

      setTicket(json.data as EarlyAccessTicketResponse);
    } catch {
      setErrorMsg("Unable to connect right now. Please try again in a moment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const shareOnWhatsApp = () => {
    const shareLink = ticket?.referralUrl || "https://coachingsnearme.in/early-access";
    const text = encodeURIComponent(
      `I just reserved my CoachingsNearMe Early Access Pass (Launching ${siteConfig.launchWindow})! Explore verified coachings in your pincode & join using my invite link: ${shareLink}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const copyReferral = async () => {
    if (!ticket?.referralUrl) return;
    await navigator.clipboard.writeText(ticket.referralUrl);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const isWave1 = pincode.startsWith("851");

  return (
    <>
      <Navbar theme="dark" />
      <main className="min-h-screen pt-28 pb-20 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 mesh-gradient-dark opacity-60 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
            >
              &larr; Back to Home
            </Link>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-300 text-xs font-semibold uppercase tracking-wide mb-4 ml-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Public Rollout: {siteConfig.launchWindow}
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-3">
              Reserve Your{" "}
              <span className="bg-gradient-to-r from-primary-400 to-cyan-300 bg-clip-text text-transparent">
                Early Access Ticket
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Verified pincode discovery, honest student reviews, and organized batch workspaces.
              Submit once to receive an instant Pass ID &amp; Resend confirmation email.
            </p>
            {referralCode && !ticket && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                ⚡ Referral Bonus Applied: {referralCode} (+Priority Queue Boost)
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {!ticket ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                className="bg-white/[0.04] border border-white/12 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl"
              >
                <form onSubmit={handleSubmit} className="space-y-7">
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="websiteUrl"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  {/* Role Switcher */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                      Who are you? <span className="text-rose-400">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(
                        [
                          { role: "student", icon: "🎓", label: "Student" },
                          { role: "coaching", icon: "🏫", label: "Coaching Center" },
                          { role: "teacher", icon: "👨‍🏫", label: "Teacher / Tutor" },
                          { role: "parent", icon: "👪", label: "Parent" },
                        ] as const
                      ).map((item) => (
                        <button
                          type="button"
                          key={item.role}
                          onClick={() => {
                            setRole(item.role);
                            setPreferredFeatures([]);
                          }}
                          className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                            role === item.role
                              ? "bg-primary-600/25 border-primary-400 text-white shadow-lg"
                              : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-2xl">{item.icon}</span>
                          <span className="text-xs font-semibold">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Personal Info */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Full Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aarav Kumar"
                        className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Email Address (Ticket Delivery) <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        10-Digit Mobile / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        6-Digit Area Pincode <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => {
                          const next = e.target.value.replace(/\D/g, "");
                          setPincode(next);
                          if (!/^\d{6}$/.test(next)) setCityInfo(null);
                        }}
                        placeholder="e.g. 851133"
                        className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                      />
                      {cityInfo && (
                        <p className="mt-1.5 text-[11px] font-medium text-emerald-300">
                          📍 {cityInfo.city}, {cityInfo.state} &bull;{" "}
                          {isWave1 ? "Wave 1 Immediate Rollout Zone" : "Priority Expansion Queue"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Role-specific fields */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    {(role === "coaching" || role === "teacher") && (
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          {role === "coaching" ? "Coaching Institute Name" : "Teaching Specialty / Classes"}
                        </label>
                        <input
                          type="text"
                          value={instituteName}
                          onChange={(e) => setInstituteName(e.target.value)}
                          placeholder={role === "coaching" ? "e.g. Apex Science Academy" : "e.g. Physics Class 11-12"}
                          className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                        />
                      </div>
                    )}
                    {role === "coaching" && (
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Current Student Strength
                        </label>
                        <select
                          value={studentBatchSize}
                          onChange={(e) => setStudentBatchSize(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/15 text-sm text-white focus:outline-none focus:border-primary-400"
                        >
                          <option>Under 50 students</option>
                          <option>50-200 students</option>
                          <option>200-500 students</option>
                          <option>500+ students</option>
                        </select>
                      </div>
                    )}
                    <div className={role === "student" || role === "parent" ? "sm:col-span-2" : ""}>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Target Exams / Subjects
                      </label>
                      <input
                        type="text"
                        value={subjectsText}
                        onChange={(e) => setSubjectsText(e.target.value)}
                        placeholder="e.g. JEE Main, NEET, Bihar Board 12th, Physics"
                        className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                  </div>

                  {/* Feature Priorities */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                      What excites you most?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {featureSets[role].map((feat) => {
                        const selected = preferredFeatures.includes(feat);
                        return (
                          <button
                            type="button"
                            key={feat}
                            onClick={() => toggleFeature(feat)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                              selected
                                ? "bg-primary-600/30 border-primary-400 text-white"
                                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            {selected ? "✓ " : "+ "}
                            {feat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Message or Specific Institute Request (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Which local coaching in your area should we verify first?"
                      className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-400"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-2xl bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-xl shadow-primary-600/25 cursor-pointer"
                  >
                    {isSubmitting ? "Issuing Verified Pass..." : "Confirm & Issue My Priority Pass →"}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="ticket"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/[0.06] border border-emerald-400/30 rounded-3xl p-8 sm:p-10 text-center max-w-xl mx-auto shadow-2xl backdrop-blur-xl"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-5">
                  ✓ {ticket.alreadyRegistered ? "Pass Already Issued" : "Official Waitlist Pass Issued"}
                </div>

                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2">
                  Welcome Aboard, {ticket.fullName}!
                </h2>
                <p className="text-sm text-slate-300 mb-6">
                  Targeted Public Release: <strong>{ticket.targetLaunchWindow}</strong>.{" "}
                  {ticket.emailDispatched
                    ? `We sent your ticket confirmation to ${ticket.email}.`
                    : `Saved securely under ${ticket.email}.`}
                </p>

                <div className="rounded-2xl bg-slate-900/90 border border-white/15 p-5 mb-6 text-left space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-dashed border-white/15">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Priority Ticket
                      </div>
                      <div className="font-mono text-2xl font-extrabold text-primary-400">
                        #{ticket.ticketCode}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Queue Rank
                      </div>
                      <div className="text-2xl font-extrabold text-emerald-400">
                        #{ticket.queuePosition}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
                    <div>
                      <span className="text-slate-500 block">Rollout Wave</span>
                      <span className="font-semibold text-white">{ticket.waveLabel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">City / Pincode</span>
                      <span className="font-semibold text-white">
                        {ticket.city}
                        {ticket.pincode ? ` (${ticket.pincode})` : ""}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Referral Boost */}
                <div className="rounded-2xl bg-primary-500/10 border border-primary-400/25 p-4 mb-6 text-left">
                  <div className="text-xs font-bold text-primary-300 mb-1">
                    ⚡ Jump the Waitlist (+10 score per invite)
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input
                      readOnly
                      value={ticket.referralUrl}
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-950/70 border border-white/15 text-xs font-mono text-primary-200"
                    />
                    <button
                      type="button"
                      onClick={copyReferral}
                      className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white"
                    >
                      {copiedRef ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    type="button"
                    onClick={shareOnWhatsApp}
                    className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
                  >
                    Share Referral via WhatsApp
                  </button>
                  <Link
                    href={ticket.pincode ? `/map?pincode=${ticket.pincode}` : "/map"}
                    className="px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-semibold text-xs"
                  >
                    Explore Live Map &rarr;
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </>
  );
}
