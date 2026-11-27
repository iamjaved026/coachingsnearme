"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const SUBJECT_PRESETS = [
  "Physics",
  "Chemistry",
  "Mathematics",
  "Biology",
  "English",
  "Computer Science",
  "Commerce",
  "JEE Main / Adv",
  "NEET Medical",
  "Board Exams (10th/12th)",
];

interface MissingCoachingResult {
  duplicateDetected: boolean;
  message: string;
  suggestionCode?: string;
  estimatedReviewWindow?: string;
  existingCoaching?: {
    id: string;
    name: string;
    slug?: string | null;
  };
}

interface MissingCoachingModalProps {
  open: boolean;
  initialPincode?: string;
  initialCity?: string;
  onClose: () => void;
}

export default function MissingCoachingModal({
  open,
  initialPincode = "",
  initialCity = "",
  onClose,
}: MissingCoachingModalProps) {
  const [instituteName, setInstituteName] = useState("");
  const [pincode, setPincode] = useState(initialPincode);
  const [city, setCity] = useState(initialCity);
  const [fullAddress, setFullAddress] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");
  const [subjects, setSubjects] = useState<string[]>(["Physics", "Mathematics"]);
  const [submitterName, setSubmitterName] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [submitterRole, setSubmitterRole] = useState<"student" | "parent" | "teacher" | "owner">("student");
  const [notes, setNotes] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const openedAtRef = useRef<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<MissingCoachingResult | null>(null);

  useEffect(() => {
    if (open) {
      openedAtRef.current = Date.now();
    }
  }, [open]);

  useEffect(() => {
    if (!/^\d{6}$/.test(pincode)) return;
    fetch(`/api/pincodes?pincode=${pincode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data?.city && !city) {
          setCity(json.data.city);
        }
      })
      .catch(() => {});
  }, [pincode, city]);

  if (!open) return null;

  const toggleSubject = (sub: string) => {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const handleClose = () => {
    setResult(null);
    setErrorMsg("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (subjects.length === 0) {
      setErrorMsg("Select at least one subject taught at this coaching.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/coachings/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteName: instituteName.trim(),
          pincode: pincode.trim(),
          city: city.trim() || "Teghra",
          fullAddress: fullAddress.trim(),
          primaryPhone: primaryPhone.trim() || null,
          monthlyFee: monthlyFee ? Number(monthlyFee) : null,
          subjects,
          submitterName: submitterName.trim(),
          submitterEmail: submitterEmail.trim() || null,
          submitterRole,
          notes: notes.trim() || null,
          websiteUrl,
          formOpenedAtMs: openedAtRef.current,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setErrorMsg(
          json?.error?.message || "Please verify all required fields and try again."
        );
        return;
      }
      setResult(json.data as MissingCoachingResult);
    } catch {
      setErrorMsg("Unable to submit right now. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-8">
        <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-400">
              Crowdsourced ATLAS Verification
            </span>
            <h3 className="font-display font-bold text-xl mt-0.5">
              Add a Missing Coaching Institute
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Coaching Institute Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={instituteName}
                    onChange={(e) => setInstituteName(e.target.value)}
                    placeholder="e.g. Aryabhatta Science Classes"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    6-Digit Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="851133"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Teghra"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street Address / Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Near Station Road, Opposite High School"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={primaryPhone}
                    onChange={(e) => setPrimaryPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Approx. Monthly Fee ₹ (Optional)
                  </label>
                  <input
                    type="number"
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(e.target.value)}
                    placeholder="1500"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subjects / Exams Offered *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_PRESETS.map((sub) => {
                    const active = subjects.includes(sub);
                    return (
                      <button
                        type="button"
                        key={sub}
                        onClick={() => toggleSubject(sub)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                          active
                            ? "bg-primary-600 border-primary-600 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    You Are
                  </label>
                  <select
                    value={submitterRole}
                    onChange={(e) =>
                      setSubmitterRole(
                        e.target.value as "student" | "parent" | "teacher" | "owner"
                      )
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="student">Student</option>
                    <option value="owner">Institute Owner</option>
                    <option value="teacher">Teacher</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Waitlist Email (+15 Boost)
                  </label>
                  <input
                    type="email"
                    value={submitterEmail}
                    onChange={(e) => setSubmitterEmail(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional teacher names, timings, or landmark tips for our field verifier..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-md cursor-pointer"
                >
                  {submitting ? "Running Duplicate Check & Submitting..." : "Submit For ATLAS Verification"}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4">
              {result.duplicateDetected ? (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-2xl">
                    ⚠️
                  </div>
                  <h4 className="font-display font-bold text-xl text-slate-900">
                    Already Listed in Directory!
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {result.message}
                  </p>
                  {result.existingCoaching?.slug && (
                    <Link
                      href={`/coaching/${result.existingCoaching.slug}`}
                      className="inline-block px-5 py-2.5 rounded-xl bg-primary-600 text-white text-xs font-semibold"
                    >
                      Open {result.existingCoaching.name} Profile &rarr;
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
                    ✓
                  </div>
                  <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-bold">
                    Queue ID: {result.suggestionCode}
                  </div>
                  <h4 className="font-display font-bold text-xl text-slate-900">
                    Submitted to ATLAS Verification Queue!
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {result.message} Expected field audit window:{" "}
                    <strong>{result.estimatedReviewWindow}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                  >
                    Back to Map Explorer
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
