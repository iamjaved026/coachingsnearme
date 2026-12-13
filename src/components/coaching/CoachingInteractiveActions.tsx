"use client";

import { useEffect, useState } from "react";
import {
  ChatIcon,
  CloseIcon,
  DirectionsIcon,
  PhoneIcon,
  QrIcon,
} from "./CoachingProfileIcons";

interface CoachingInteractiveActionsProps {
  coachingId: string;
  coachingName: string;
  canonicalUrl: string;
  isVerified: boolean;
  city: string;
  phone?: string;
  whatsapp?: string;
  directionsUrl: string;
  feeLabel: string;
  modeLabel: string;
  scheduleLabel: string;
  updatedLabel: string;
}

export default function CoachingInteractiveActions({
  coachingId,
  coachingName,
  canonicalUrl,
  isVerified,
  city,
  phone,
  whatsapp,
  directionsUrl,
  feeLabel,
  modeLabel,
  scheduleLabel,
  updatedLabel,
}: CoachingInteractiveActionsProps) {
  const [modalMode, setModalMode] = useState<"none" | "claim" | "report" | "review" | "qr">("none");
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

  const badgeHtml = `<a href="${canonicalUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;background:#00142F;color:#ffffff;font-family:sans-serif;font-size:12px;font-weight:700;text-decoration:none;border:1px solid #334155;">✓ ${isVerified ? "Verified" : "Listed"} on CoachingsNearMe.in</a>`;

  useEffect(() => {
    const onOpenModal = (e: Event) => {
      const mode = (e as CustomEvent<{ mode?: "claim" | "report" | "review" | "qr" }>).detail?.mode;
      if (mode) setModalMode(mode);
    };
    window.addEventListener("cnm:open-trust-modal", onOpenModal);
    return () => window.removeEventListener("cnm:open-trust-modal", onOpenModal);
  }, []);

  useEffect(() => {
    if (modalMode !== "qr" || qrDataUrl) return;
    import("qrcode").then((QRCode) => {
      QRCode.toDataURL(canonicalUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#00142F", light: "#ffffff" },
      }).then(setQrDataUrl);
    });
  }, [modalMode, canonicalUrl, qrDataUrl]);

  const cleanWa = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.length === 10 ? `91${cleanWa}` : cleanWa}?text=${encodeURIComponent(
        `Hi ${coachingName} team, I found your institute on CoachingsNearMe.in (${city}) and would like to know batch timings and fee details.`
      )}`
    : null;

  const handleTrustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitErr("");
    setSubmitting(true);
    try {
      const type = modalMode === "claim" ? "claim" : "report_info";
      const prefix = modalMode === "review" ? "[Student Feedback] " : "";
      const res = await fetch("/api/coachings/trust-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slugOrId: coachingId,
          type,
          requesterName: requesterName.trim(),
          requesterPhone: requesterPhone.trim() || null,
          requesterEmail: requesterEmail.trim() || null,
          requesterRole: modalMode === "claim" ? "owner" : "student",
          details: `${prefix}${details.trim()}`,
          websiteUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setSubmitErr(json?.error?.message || "Please verify your details and retry.");
        return;
      }
      setSubmitMsg(json.data?.message || "Submitted cleanly! Our verification desk has logged your note.");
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
    <div className="flex flex-col gap-4">
      {/* Primary Action Card */}
      <article className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-4">
        <header className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#CBD5E1]">
          <div>
            <span className="block font-semibold text-[11px] uppercase tracking-wider text-[#475569]">
              Starting Fee
            </span>
            <div className="font-cnm-display text-[22px] text-[#00142F] tabular-nums leading-tight mt-0.5">
              {feeLabel}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-[#DCFCE7] text-[#14532D] text-[12px] font-semibold">
            {modeLabel}
          </span>
        </header>

        <div className="flex flex-col gap-2">
          {phone ? (
            <a
              href={`tel:${phone}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#0F294A] text-white text-[14px] font-semibold transition-colors"
            >
              <PhoneIcon className="w-4 h-4" />
              <span>Call Institute</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setModalMode("report")}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#0F294A] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <PhoneIcon className="w-4 h-4" />
              <span>Request Contact Number</span>
            </button>
          )}

          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-[14px] font-semibold transition-colors"
            >
              <ChatIcon className="w-4 h-4" />
              <span>WhatsApp Inquiry</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setModalMode("claim")}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <ChatIcon className="w-4 h-4" />
              <span>Inquiry / Claim Desk</span>
            </button>
          )}

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] text-[#0B1C30] text-[14px] font-semibold transition-colors"
          >
            <DirectionsIcon className="w-4 h-4" />
            <span>Get Directions</span>
          </a>
        </div>

        <footer className="pt-3 border-t border-[#CBD5E1] flex flex-col gap-1.5 text-[13px] text-[#475569]">
          <div className="flex items-center justify-between gap-2">
            <span>Operating Hours</span>
            <span className="text-[#00142F] font-semibold text-right">{scheduleLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>Directory Status</span>
            <span className="text-[#00142F] font-semibold">
              {isVerified ? "Field Verified" : "Listed in Directory"}
            </span>
          </div>
        </footer>
      </article>

      {/* Transparency & Owner Actions */}
      <div className="bg-white border border-[#CBD5E1] rounded-xl p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-[12px] font-semibold text-[#475569]">
          <span>Last updated</span>
          <span className="text-[#00142F]">{updatedLabel}</span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#CBD5E1] text-[12px] font-semibold">
          <button
            type="button"
            onClick={() => setModalMode("report")}
            className="text-[#475569] hover:text-[#00142F] underline cursor-pointer"
          >
            Report incorrect info
          </button>
          <button
            type="button"
            onClick={() => setModalMode("claim")}
            className="text-[#1D4ED8] hover:text-[#0F294A] cursor-pointer"
          >
            Claim this institute
          </button>
        </div>

        <button
          type="button"
          onClick={() => setModalMode("qr")}
          className="w-full mt-1 py-2 px-3 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#00142F] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <QrIcon className="w-4 h-4 text-[#1D4ED8]" />
          <span>QR Standee &amp; Embed Badge</span>
        </button>

        {submitMsg && (
          <div className="p-3 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-xs text-[#14532D] font-medium">
            {submitMsg}
          </div>
        )}
      </div>

      {/* Claim / Report / Review Modal */}
      {(modalMode === "claim" || modalMode === "report" || modalMode === "review") && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[85] bg-[#00142F]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-cnm-display text-lg text-[#00142F]">
                {modalMode === "claim"
                  ? `Claim ${coachingName}`
                  : modalMode === "review"
                  ? `Share Student Feedback`
                  : `Suggest an Edit`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode("none")}
                aria-label="Close modal"
                className="w-8 h-8 rounded hover:bg-[#F1F5F9] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm text-[#0B1C30]"
              />
              <input
                type="tel"
                value={requesterPhone}
                onChange={(e) => setRequesterPhone(e.target.value)}
                placeholder="10-digit Mobile / WhatsApp"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm text-[#0B1C30]"
              />
              <input
                type="email"
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                placeholder="Email (Optional)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm text-[#0B1C30]"
              />
              <textarea
                required
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  modalMode === "claim"
                    ? "Your designation (Director / Owner) & official contact note..."
                    : modalMode === "review"
                    ? "Share your genuine experience on Teaching Quality, Batches, and Infrastructure..."
                    : "Tell us what fee, timing, facility, or address should be updated..."
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm text-[#0B1C30]"
              />
              {submitErr && (
                <div className="p-2.5 rounded-lg bg-[#FFDAD6] text-xs text-[#93000A] font-medium">
                  {submitErr}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#0F294A] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Standee & Backlink Badge Modal */}
      {modalMode === "qr" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[85] bg-[#00142F]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-[#CBD5E1] w-full max-w-md p-6 text-center space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-cnm-display text-lg text-[#00142F]">Official Desk QR &amp; Badge</h3>
              <button
                type="button"
                onClick={() => setModalMode("none")}
                aria-label="Close modal"
                className="w-8 h-8 rounded hover:bg-[#F1F5F9] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Print for your coaching reception desk so students can check verified batches &amp; directions in 1 scan.
            </p>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] inline-block">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={`${coachingName} QR Code`} className="w-48 h-48 mx-auto rounded" />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-xs text-[#64748B]">
                  Generating QR...
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={downloadQrStandee}
                className="flex-1 py-2.5 rounded-lg bg-[#00142F] hover:bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
              >
                Download QR PNG
              </button>
              <button
                type="button"
                onClick={copyBadge}
                className="flex-1 py-2.5 rounded-lg bg-[#DBEAFE] text-[#1E3A8A] text-xs font-semibold cursor-pointer"
              >
                {copiedBadge ? "Copied HTML!" : "Copy Website Badge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileBottomActionBar({
  phone,
  whatsapp,
  coachingName,
  city,
  directionsUrl,
}: {
  phone?: string;
  whatsapp?: string;
  coachingName: string;
  city: string;
  directionsUrl: string;
}) {
  const cleanWa = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.length === 10 ? `91${cleanWa}` : cleanWa}?text=${encodeURIComponent(
        `Hi ${coachingName} (${city}), I found your listing on CoachingsNearMe.in and want fee & batch details.`
      )}`
    : null;

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#CBD5E1] px-4 py-2.5 flex items-center gap-2">
      {phone ? (
        <a
          href={`tel:${phone}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold"
        >
          <PhoneIcon className="w-4 h-4" />
          <span>Call</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("cnm:open-trust-modal", { detail: { mode: "report" } }))}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
        >
          <PhoneIcon className="w-4 h-4" />
          <span>Request No.</span>
        </button>
      )}

      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold"
        >
          <ChatIcon className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("cnm:open-trust-modal", { detail: { mode: "claim" } }))}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
        >
          <ChatIcon className="w-4 h-4" />
          <span>Inquiry</span>
        </button>
      )}

      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get Directions"
        className="w-11 h-11 rounded-lg border border-[#CBD5E1] bg-white text-[#00142F] flex items-center justify-center shrink-0"
      >
        <DirectionsIcon className="w-5 h-5" />
      </a>
    </div>
  );
}
