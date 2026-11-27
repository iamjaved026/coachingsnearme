"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AnimatedSection from "./AnimatedSection";
import { siteConfig } from "@/config/site";
import type { EarlyAccessTicketResponse, WaitlistStatsResponse } from "@/lib/api";

export default function Waitlist() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [role, setRole] = useState<"student" | "parent" | "teacher" | "coaching">("student");
  const [websiteUrl, setWebsiteUrl] = useState(""); // Honeypot
  const openedAtRef = useRef<number>(0);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [ticket, setTicket] = useState<EarlyAccessTicketResponse | null>(null);
  const [stats, setStats] = useState<WaitlistStatsResponse | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
    fetch("/api/waitlist/stats")
      .then((r) => r.json())
      .then((res) => {
        if (res?.data) setStats(res.data);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          pincode: pincode.trim() || null,
          role,
          source: "homepage_waitlist",
          websiteUrl,
          formOpenedAtMs: openedAtRef.current,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        setStatus("error");
        setErrorMsg(
          json?.error?.message || "Please check your details and try again."
        );
        return;
      }

      setTicket(json.data as EarlyAccessTicketResponse);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please retry in a few seconds.");
    }
  };

  const copyReferral = async () => {
    if (!ticket?.referralUrl) return;
    await navigator.clipboard.writeText(ticket.referralUrl);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  return (
    <section id="early-access" className="relative py-20 lg:py-28 bg-slate-950 text-white overflow-hidden">
      <div className="absolute inset-0 mesh-gradient-dark pointer-events-none" />
      <div className="section-container relative z-10">
        <AnimatedSection className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-primary-300 text-xs font-semibold tracking-wide uppercase mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Waitlist Open &bull; Launch: {siteConfig.launchWindow}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4">
              Claim Your <span className="text-primary-400">Priority Pass</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Get instant confirmation via email with your Ticket ID, wave assignment, and referral
              link to move up ahead of the Early March 2027 public release.
            </p>
            {stats && stats.totalSignups > 0 && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs font-medium">
                <span>🎟️ {stats.totalSignups} Early Access Passes Reserved</span>
                {stats.topDemandCities?.[0] && (
                  <span>&bull; Top Demand: {stats.topDemandCities[0].city}</span>
                )}
              </div>
            )}
          </div>

          {!ticket ? (
            <div className="rounded-3xl bg-white/[0.05] border border-white/12 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot */}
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

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "student", label: "Student" },
                      { id: "parent", label: "Parent" },
                      { id: "teacher", label: "Teacher" },
                      { id: "coaching", label: "Institute" },
                    ] as const
                  ).map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setRole(item.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        role === item.id
                          ? "bg-primary-600 border-primary-400 text-white shadow-sm"
                          : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-400"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address (for Ticket) *"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-400"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit WhatsApp / Mobile (Optional)"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-400"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit Pincode (e.g. 851133)"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-primary-400"
                  />
                </div>

                {status === "error" && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-4 py-2.5 text-xs text-rose-200">
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-lg cursor-pointer"
                  >
                    {status === "loading" ? "Issuing Pass..." : "Get Instant Waitlist Ticket →"}
                  </button>
                  <Link
                    href="/early-access"
                    className="text-xs font-medium text-primary-300 hover:text-primary-200 underline"
                  >
                    Need full institute / exam form? Open Full Intake &rarr;
                  </Link>
                </div>
              </form>
            </div>
          ) : (
            <div className="rounded-3xl bg-white/10 border border-emerald-400/35 p-6 sm:p-8 backdrop-blur-xl text-center">
              <div className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
                {ticket.alreadyRegistered ? "Existing Waitlist Pass Retrieved" : "Waitlist Pass Confirmed"}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white tracking-wider mb-1">
                #{ticket.ticketCode}
              </div>
              <p className="text-sm text-slate-300 mb-5">
                {ticket.waveLabel} &bull; Queue Rank <strong>#{ticket.queuePosition}</strong> &bull;{" "}
                {ticket.emailDispatched
                  ? "Confirmation email sent via Resend!"
                  : "Pass recorded cleanly!"}
              </p>

              <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4 mb-5">
                <p className="text-xs text-slate-300 mb-2">
                  Invite classmates or teachers (+10 priority boost per referral):
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    readOnly
                    value={ticket.referralUrl}
                    className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-primary-300"
                  />
                  <button
                    type="button"
                    onClick={copyReferral}
                    className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold"
                  >
                    {copiedRef ? "Copied!" : "Copy Invite Link"}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href={ticket.pincode ? `/map?pincode=${ticket.pincode}` : "/map"}
                  className="px-5 py-2.5 rounded-xl bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100"
                >
                  Explore Map Near You &rarr;
                </Link>
              </div>
            </div>
          )}
        </AnimatedSection>
      </div>
    </section>
  );
}
