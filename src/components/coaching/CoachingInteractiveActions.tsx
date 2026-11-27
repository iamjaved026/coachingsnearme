"use client";

import { useEffect, useState } from "react";

interface CoachingInteractiveActionsProps {
  coachingId: string;
  coachingName: string;
  canonicalUrl: string;
  isVerified: boolean;
  city: string;
}

export default function CoachingInteractiveActions({
  coachingId,
  coachingName,
  canonicalUrl,
  isVerified,
  city,
}: CoachingInteractiveActionsProps) {
  const [modalMode, setModalMode] = useState<"none" | "claim" | "report" | "qr">("none");
  const [requesterName, setRequesterName] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [details, setDetails] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");
  const [submitErr, setSubmitErr] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedBadge, setCopiedBadge] = useState(false);

  const badgeHtml = `<a href="${canonicalUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;background:#0f172a;color:#ffffff;font-family:sans-serif;font-size:12px;font-weight:700;text-decoration:none;border:1px solid #334155;">✓ ${isVerified ? "Verified" : "Listed"} on CoachingsNearMe.in</a>`;

  useEffect(() => {
    if (modalMode !== "qr" || qrDataUrl) return;
    import("qrcode").then((QRCode) => {
      QRCode.toDataURL(canonicalUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      }).then(setQrDataUrl);
    });
  }, [modalMode, canonicalUrl, qrDataUrl]);

  const handleShare = async () => {
    const shareText = `Check out ${coachingName} (${city}) on CoachingsNearMe!\n${canonicalUrl}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${coachingName} | CoachingsNearMe`,
          text: shareText,
          url: canonicalUrl,
        });
        return;
      } catch {
        // User cancelled or fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(canonicalUrl);
    setSubmitMsg("Profile link copied to clipboard!");
    setTimeout(() => setSubmitMsg(""), 2500);
  };

  const handleTrustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitErr("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/coachings/trust-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slugOrId: coachingId,
          type: modalMode === "claim" ? "claim" : "report_info",
          requesterName: requesterName.trim(),
          requesterPhone: requesterPhone.trim() || null,
          requesterEmail: requesterEmail.trim() || null,
          requesterRole: modalMode === "claim" ? "owner" : "student",
          details: details.trim(),
          websiteUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setSubmitErr(json?.error?.message || "Please verify your details and retry.");
        return;
      }
      setSubmitMsg(json.data?.message || "Submitted cleanly!");
      setModalMode("none");
      setRequesterName("");
      setDetails("");
    } catch {
      setSubmitErr("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadQrStandee = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${coachingName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr-standee.png`;
    link.click();
  };

  const copyBadge = async () => {
    await navigator.clipboard.writeText(badgeHtml);
    setCopiedBadge(true);
    setTimeout(() => setCopiedBadge(false), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleShare}
          className="flex-1 min-w-[120px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
        >
          Share Profile
        </button>
        <button
          type="button"
          onClick={() => setModalMode("qr")}
          className="flex-1 min-w-[120px] px-4 py-2.5 rounded-xl bg-primary-50 hover:bg-primary-100 border border-primary-200 text-primary-700 text-xs font-semibold cursor-pointer"
        >
          QR Standee &amp; Badge
        </button>
      </div>

      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setModalMode("claim")}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-left text-xs font-semibold text-slate-800 flex items-center justify-between cursor-pointer"
        >
          <span>🏛️ Own or Manage this Coaching? Claim Profile</span>
          <span className="text-primary-600">&rarr;</span>
        </button>
        <button
          type="button"
          onClick={() => setModalMode("report")}
          className="w-full py-2 px-4 rounded-xl text-left text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          🛠️ Spot wrong fee, timing or address? Report Update
        </button>
      </div>

      {submitMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
          {submitMsg}
        </div>
      )}

      {/* Claim / Report Modal */}
      {(modalMode === "claim" || modalMode === "report") && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {modalMode === "claim" ? `Claim ${coachingName}` : `Report Update`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode("none")}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleTrustSubmit} className="space-y-3">
              <input
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />
              <input
                type="text"
                required
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="Your Full Name *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="tel"
                value={requesterPhone}
                onChange={(e) => setRequesterPhone(e.target.value)}
                placeholder="10-digit Mobile / WhatsApp"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="email"
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                placeholder="Official Email (Optional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  modalMode === "claim"
                    ? "Describe your role at this coaching center and preferred callback timing..."
                    : "Tell us what phone number, fee, or address needs updating..."
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              {submitErr && <p className="text-xs text-rose-600">{submitErr}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable QR Standee & Backlink Embed Badge Modal */}
      {modalMode === "qr" && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Institute Desk QR &amp; Embed Badge
              </h3>
              <button
                type="button"
                onClick={() => setModalMode("none")}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center mb-4">
              <div className="text-xs font-bold text-primary-700 uppercase tracking-wider mb-1">
                CoachingsNearMe Official Desk Standee
              </div>
              <div className="font-display font-bold text-base text-slate-900 mb-3">
                {coachingName}
              </div>
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${coachingName}`}
                  className="w-44 h-44 mx-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                />
              ) : (
                <div className="w-44 h-44 mx-auto rounded-xl bg-slate-200 animate-pulse" />
              )}
              <p className="text-[11px] text-slate-600 mt-3">
                Scan with Google Lens or phone camera to view live batches, fee table, and open in
                CoachingsNearMe Android app.
              </p>
              <button
                type="button"
                onClick={downloadQrStandee}
                className="mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Download High-Res QR PNG
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">
                Website Verification Badge (HTML Snippet):
              </div>
              <textarea
                readOnly
                rows={2}
                value={badgeHtml}
                className="w-full p-2.5 rounded-xl bg-slate-900 text-primary-300 font-mono text-[11px]"
              />
              <button
                type="button"
                onClick={copyBadge}
                className="mt-2 px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold cursor-pointer"
              >
                {copiedBadge ? "Copied HTML Badge!" : "Copy Website Badge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
