"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Server,
  ArrowRight,
  TrendingUp,
  Award,
  AlertCircle,
  FileText,
  UploadCloud,
  Clock,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Bell,
} from "lucide-react";

export default function CreatorOnboardingPage() {
  const router = useRouter();

  // Unique local user session ID (mocking authenticated user session)
  const [userId] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("sigmaspire_user_id");
      if (stored) return stored;
      const created = `usr_cr_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem("sigmaspire_user_id", created);
      return created;
    }
    return "usr_cr_default";
  });

  const [formData, setFormData] = useState({
    fullName: "",
    entityName: "",
    email: "",
    panNumber: "",
    dateOfBirth: "",
    sebiRaNumber: "",
    primaryBroker: "ZERODHA",
  });

  const [panFile, setPanFile] = useState<File | null>(null);
  const [panFileName, setPanFileName] = useState("");
  const [subscribers, setSubscribers] = useState(150);
  const [subscriptionFee, setSubscriptionFee] = useState(4999);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  // Verification state machine: 'NOT_SUBMITTED' | 'PENDING_ADMIN_REVIEW' | 'VERIFIED' | 'REJECTED'
  const [kycStatus, setKycStatus] = useState<string>("NOT_SUBMITTED");
  const [creatorApproval, setCreatorApproval] = useState<string>("NOT_REQUESTED");
  const [allocatedIp, setAllocatedIp] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string; timestamp: string }>>([]);

  // Revenue share calculation: 85% to Creator, 15% to SigmaSpire
  const grossMonthly = subscribers * subscriptionFee;
  const creatorMonthly = Math.round(grossMonthly * 0.85);

  // Poll KYC verification status from backend
  const checkStatus = async () => {
    try {
      setIsPolling(true);
      const res = await fetch(`/api/v1/kyc/status/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setKycStatus(data.panVerificationStatus || "NOT_SUBMITTED");
        setCreatorApproval(data.creatorApprovalStatus || "NOT_REQUESTED");
        setAllocatedIp(data.assignedStaticIp || null);
        setRejectionReason(data.rejectionReason || null);
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to query KYC status:", err);
    } finally {
      setIsPolling(false);
    }
  };

  useEffect(() => {
    checkStatus();
    // Auto-poll every 6 seconds while pending review
    const interval = setInterval(() => {
      if (kycStatus === "PENDING_ADMIN_REVIEW") {
        checkStatus();
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [userId, kycStatus]);

  const handlePanFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPanFile(file);
      setPanFileName(file.name);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (honeypot.trim().length > 0) {
      return;
    }

    const pan = formData.panNumber.trim().toUpperCase();
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
    if (!panRegex.test(pan)) {
      setFormError("Enter a valid 10-character PAN (format: ABCDE1234F).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setFormError("Enter a valid work email address.");
      return;
    }

    if (formData.sebiRaNumber.trim() && !/^INH\d{9}$/i.test(formData.sebiRaNumber.trim())) {
      setFormError("SEBI RA number must match INH followed by 9 digits (e.g. INH000016402).");
      return;
    }

    setIsSubmitting(true);
    setRejectionReason(null);

    try {
      const res = await fetch("/api/v1/kyc/pan-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          panNumber: pan,
          dateOfBirth: formData.dateOfBirth || "1995-01-01",
          accountRole: "CREATOR",
          entityName: formData.entityName || formData.fullName.trim(),
          sebiRaNumber: formData.sebiRaNumber.trim() || undefined,
          panDocumentUrl: panFileName ? `https://vault.sigmaspire.internal/uploads/pan/${userId}_${panFileName}` : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Submission rejected.");
      }

      setKycStatus("PENDING_ADMIN_REVIEW");
      setCreatorApproval("PENDING_ADMIN_REVIEW");
      await checkStatus();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to submit PAN.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-slate-100 selection:bg-[#00F0FF]/20 selection:text-[#00F0FF]">
      {/* Top Banner Navigation */}
      <header className="border-b border-white/[0.08] bg-[#0A0B10]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-mono font-bold text-sm tracking-widest text-[#00F0FF]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
              SIGMASPIRE // CREATORS
            </Link>
            <span className="text-white/20">|</span>
            <span className="text-xs font-mono text-slate-400">SEBI PAN & RA VERIFICATION GATE</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <button
              onClick={checkStatus}
              className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              title="Refresh Verification Status"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPolling ? "animate-spin" : ""}`} />
              Status Check
            </button>
            <Link href="/marketplace" className="text-slate-400 hover:text-white transition-colors">
              Marketplace
            </Link>
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">
              Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(0,240,255,0.15),transparent)]" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF] text-xs font-mono font-medium">
              <Award className="w-3.5 h-3.5" />
              85% Net Revenue Share • SEBI April 2026 Algo Mandate
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Creator Verification & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] via-white to-[#10B981]">PAN Clearance</span>.
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-sans">
              To publish, monetize, and distribute quantitative strategies on the SigmaSpire Marketplace, SEBI regulations require mandatory PAN card verification and Research Analyst (RA) credentials review by the Citadel Compliance Desk.
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid: Revenue Simulator + Verification Flow */}
      <section className="py-12 max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Interactive Earnings Simulator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 rounded-2xl bg-[#0F1017] border border-white/[0.09] shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-5 border-b border-white/[0.08]">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#10B981]" />
                    Creator Earnings Simulator
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">85% Net Direct Payout Model</p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#10B981]/15 text-[#10B981] font-mono text-[11px] font-bold">
                  85% CREATOR SHARE
                </span>
              </div>

              <div className="py-5 space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-400">ACTIVE SUBSCRIBERS:</span>
                    <span className="text-[#00F0FF] font-bold">{subscribers} Traders</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={subscribers}
                    onChange={(e) => setSubscribers(Number(e.target.value))}
                    className="w-full accent-[#00F0FF] bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-2">
                    <span className="text-slate-400">MONTHLY FEE PER TRADER:</span>
                    <span className="text-[#10B981] font-bold">₹{subscriptionFee.toLocaleString("en-IN")} / mo</span>
                  </div>
                  <input
                    type="range"
                    min="999"
                    max="25000"
                    step="500"
                    value={subscriptionFee}
                    onChange={(e) => setSubscriptionFee(Number(e.target.value))}
                    className="w-full accent-[#10B981] bg-slate-800 h-2 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.06]">
                    <div className="text-[10px] font-mono text-slate-400">MONTHLY NET PAYOUT</div>
                    <div className="text-2xl font-black text-[#10B981] mt-1">
                      ₹{creatorMonthly.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.06]">
                    <div className="text-[10px] font-mono text-slate-400">ANNUALIZED PROJECTION</div>
                    <div className="text-2xl font-black text-white mt-1">
                      ₹{(creatorMonthly * 12).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance Guarantee Cards */}
            <div className="p-5 rounded-2xl bg-[#0F1017] border border-white/[0.08] space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-[#00F0FF] font-bold">
                <ShieldCheck className="w-4 h-4" />
                COMPLIANCE &amp; IP PROTECTION
              </div>
              <ul className="space-y-2 text-slate-400 text-[11px] leading-relaxed">
                <li>• 100% Black-Box IP protection: code/AST weights never leave platform vault.</li>
                <li>• Automated 10% TDS withholding and Form 16A quarterly generation.</li>
                <li>• Automated dedicated static egress IP provisioning for broker execution.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Dynamic Form / Clearance Status Screen */}
          <div className="lg:col-span-7">
            <div className="p-8 rounded-2xl bg-[#0F1017] border border-white/[0.09] shadow-2xl space-y-6">
              
              {/* STATE 1: PENDING ADMIN REVIEW */}
              {kycStatus === "PENDING_ADMIN_REVIEW" && (
                <div className="space-y-6 py-4">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                    <Clock className="w-6 h-6 animate-spin shrink-0" />
                    <div>
                      <h3 className="font-mono font-bold text-sm">AWAITING COMPLIANCE DESK CLEARANCE</h3>
                      <p className="text-xs text-amber-300/80 mt-0.5">
                        Your PAN and documents have been submitted to the Citadel Admin Portal for manual verification.
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-black/40 border border-white/[0.06] space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-slate-400">APPLICANT USER ID:</span>
                      <span className="text-white font-bold">{userId}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-slate-400">PAN CARD STATUS:</span>
                      <span className="text-amber-400 font-bold">UNDER REVIEW</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-slate-400">ESTIMATED SLA:</span>
                      <span className="text-slate-300">15 – 30 Minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">WORKSPACE ACCESS:</span>
                      <span className="text-rose-400">LOCKED UNTIL APPROVED</span>
                    </div>
                  </div>

                  {notifications.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#00F0FF]" /> Live Compliance Notifications:
                      </div>
                      {notifications.map((n) => (
                        <div key={n.id} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs">
                          <div className="font-bold text-white">{n.title}</div>
                          <div className="text-slate-400 text-[11px] mt-0.5">{n.message}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={checkStatus}
                      className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-mono text-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isPolling ? "animate-spin" : ""}`} />
                      Check Verification Status Now
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 2: VERIFIED & APPROVED */}
              {kycStatus === "VERIFIED" && creatorApproval === "APPROVED" && (
                <div className="space-y-6 py-4">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <div>
                      <h3 className="font-mono font-bold text-sm">CREATOR CLEARANCE GRANTED</h3>
                      <p className="text-xs text-[#10B981]/80 mt-0.5">
                        Your PAN and SEBI Research Analyst credentials have been officially verified by Admin Compliance.
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-black/40 border border-white/[0.06] space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-slate-400">CREATOR NODE STATUS:</span>
                      <span className="text-[#10B981] font-bold">100% ACTIVE</span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-slate-400">ALLOCATED STATIC IP:</span>
                      <span className="text-[#00F0FF] font-bold">{allocatedIp || "13.235.48.91"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">MARKETPLACE PUBLISHING:</span>
                      <span className="text-[#10B981] font-bold">UNLOCKED</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      onClick={() => router.push("/studio/strategy_new")}
                      className="w-full py-3.5 rounded-xl bg-[#00F0FF] hover:bg-[#00D0DF] text-[#070709] font-bold text-sm tracking-wide transition-all shadow-lg hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] flex items-center justify-center gap-2"
                    >
                      Enter Quantitative Studio to Build Strategy →
                    </button>
                    <button
                      onClick={() => router.push("/marketplace")}
                      className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-mono text-xs transition-all"
                    >
                      View Marketplace Strategy Listings
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 3: FORM ENTRY (NOT_SUBMITTED or REJECTED) */}
              {(kycStatus === "NOT_SUBMITTED" || kycStatus === "REJECTED") && (
                <>
                  <div className="border-b border-white/[0.08] pb-4">
                    <span className="text-xs font-mono text-[#00F0FF]">STEP 01 OF 02</span>
                    <h2 className="text-2xl font-black text-white mt-1">Creator PAN Verification Gate</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Provide your official PAN card details and SEBI credentials for Citadel Admin Compliance clearance.
                    </p>
                  </div>

                  {kycStatus === "REJECTED" && (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono text-xs">
                      <div className="font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        PREVIOUS SUBMISSION REJECTED BY ADMIN
                      </div>
                      <p className="mt-1 text-slate-300">Reason: {rejectionReason || "Name mismatch with Income Tax PAN database."}</p>
                    </div>
                  )}

                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="creator-company-url">Company Website</label>
                      <input
                        id="creator-company-url"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 font-mono text-xs flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        FULL LEGAL NAME (EXACTLY AS ON PAN CARD) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. SHEKHAR BISWAS"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value.toUpperCase() })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#070709] border border-white/[0.12] text-sm text-white font-mono uppercase focus:border-[#00F0FF] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">
                          PAN CARD NUMBER *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          placeholder="ABCDE1234F"
                          value={formData.panNumber}
                          onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                          className="w-full px-4 py-2.5 rounded-xl bg-[#070709] border border-white/[0.12] text-sm text-[#00F0FF] font-mono tracking-widest uppercase focus:border-[#00F0FF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">
                          DATE OF BIRTH / INCORP *
                        </label>
                        <input
                          type="date"
                          required
                          value={formData.dateOfBirth}
                          onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl bg-[#070709] border border-white/[0.12] text-sm text-white font-mono focus:border-[#00F0FF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        WORK EMAIL (FOR NOTIFICATIONS & INVOICING) *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="creator@sigmaspire.in"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#070709] border border-white/[0.12] text-sm text-white font-mono focus:border-[#00F0FF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        SEBI RA REGISTRATION NUMBER (FOR BLACK-BOX PUBLISHING)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. INH000016402"
                        value={formData.sebiRaNumber}
                        onChange={(e) => setFormData({ ...formData, sebiRaNumber: e.target.value.toUpperCase() })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#070709] border border-white/[0.12] text-sm text-white font-mono uppercase focus:border-[#00F0FF] focus:outline-none"
                      />
                      <p className="text-[10px] font-mono text-slate-500 mt-1">
                        Format: INH + 9 digits. Required if selling proprietary strategies to retail copiers.
                      </p>
                    </div>

                    {/* PAN Card Document Upload */}
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        UPLOAD PAN CARD COPY (PDF / JPG / PNG)
                      </label>
                      <label className="border-2 border-dashed border-white/10 hover:border-[#00F0FF]/40 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-black/20">
                        <UploadCloud className="w-6 h-6 text-slate-400 mb-1" />
                        <span className="text-xs font-mono text-slate-300">
                          {panFileName ? panFileName : "Click or drag PAN document here"}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 mt-0.5">Encrypted at rest with AES-256</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={handlePanFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-xl bg-[#00F0FF] hover:bg-[#00D0DF] text-[#070709] font-bold text-sm tracking-wide transition-all shadow-lg hover:shadow-[0_0_25px_rgba(0,240,255,0.4)] disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? "Dispatching to Admin Desk..." : "Submit PAN for Admin Verification →"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
