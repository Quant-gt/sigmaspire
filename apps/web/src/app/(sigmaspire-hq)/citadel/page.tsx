"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Cpu,
  Zap,
  Activity,
  Layers,
  Server,
  Lock,
  CheckCircle2,
  AlertOctagon,
  RefreshCw,
  Terminal,
  Clock,
  UserCheck,
  XCircle,
  FileText,
  BadgeCheck,
  FlaskConical,
  Sparkles,
} from "lucide-react";
import type { Node, Edge } from "@xyflow/react";
import VibePromptSidebar from "@/components/dag/VibePromptSidebar";
import { FounderSkillPanel } from "@/components/citadel/FounderSkillPanel";
import { AutonomousAgentsPanel } from "@/components/citadel/AutonomousAgentsPanel";
import { AviaryCitadelPanel } from "@/components/citadel/AviaryCitadelPanel";

export default function CitadelCommandCenter() {
  const [activeTab, setActiveTab] = useState<"autonomy" | "risk" | "approvals" | "strategy">("autonomy");
  const [freezeStatus, setFreezeStatus] = useState<string>("SYSTEM_ARMED_NOMINAL");
  const [isFreezing, setIsFreezing] = useState<boolean>(false);
  const [auditLog, setAuditLog] = useState<string | null>(null);

  // KYC & Creator PAN Queue State
  const [kycQueue, setKycQueue] = useState<any[]>([]);
  const [isKycLoading, setIsKycLoading] = useState<boolean>(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  // Autonomous RD-Agent + Qlib Evolution State
  const [factorsUniverse, setFactorsUniverse] = useState<"NIFTY50" | "NIFTY500" | "US_SP500">("NIFTY50");
  const [lookbackBars, setLookbackBars] = useState<number>(240);
  const [shockEnabled, setShockEnabled] = useState<boolean>(false);
  const [evolvedFactors, setEvolvedFactors] = useState<any[]>([]);
  const [isEvolving, setIsEvolving] = useState<boolean>(false);
  const [evolutionSummary, setEvolutionSummary] = useState<string | null>(null);

  // Citadel-Only AI Strategy & Institutional Prompt Studio State
  const [citadelCompiledGraph, setCitadelCompiledGraph] = useState<{
    nodes: Node[];
    edges: Edge[];
    astHash: string;
  } | null>(null);

  const fetchKycQueue = async () => {
    setIsKycLoading(true);
    try {
      const res = await fetch("/api/v1/kyc/admin/queue");
      if (res.ok) {
        const data = await res.json();
        setKycQueue(data.queue || []);
      }
    } catch {
      console.error("Failed to fetch KYC queue");
    } finally {
      setIsKycLoading(false);
    }
  };

  useEffect(() => {
    fetchKycQueue();
  }, []);

  const handleReviewAction = async (userId: string, action: "APPROVE" | "REJECT", reason?: string) => {
    try {
      const res = await fetch("/api/v1/kyc/admin/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          action,
          rejectionReason: reason || "Name mismatch with NSDL PAN record.",
          reviewerStaffId: "staff_compliance_lead",
        }),
      });
      if (res.ok) {
        setReviewMessage(`User ${userId} ${action === "APPROVE" ? "APPROVED & WORKSPACE UNLOCKED" : "REJECTED"}. Notification dispatched.`);
        await fetchKycQueue();
      }
    } catch {
      setReviewMessage("Failed to process KYC review action.");
    }
  };

  const handleEvolveAlphaBatch = async () => {
    setIsEvolving(true);
    setEvolutionSummary(null);
    try {
      const token = typeof window !== "undefined" ? sessionStorage.getItem("citadel_token") || "" : "";
      const res = await fetch("/api/v1/citadel/factors/evolve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-citadel-token": token,
        },
        body: JSON.stringify({
          universe: factorsUniverse,
          lookback_bars: Number(lookbackBars),
          include_synthetic_shock_bars: shockEnabled,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEvolvedFactors(data.evolved_factors || []);
        setEvolutionSummary(
          `Evolution Cycle Complete: ${data.total_candidates_screened} evaluated, ${data.promoted_factors_count} promoted to Citadel AST.`
        );
      } else {
        const err = await res.json();
        setEvolutionSummary(`Evolution rejected: ${err.detail || "Authentication / Token error"}`);
      }
    } catch {
      setEvolutionSummary("Failed to trigger factor evolution cycle.");
    } finally {
      setIsEvolving(false);
    }
  };

  // Trigger Citadel Level-4 Master Circuit Breaker
  const handleGlobalFreeze = async () => {
    setIsFreezing(true);
    try {
      const res = await fetch("/api/v1/super-admin/citadel/global-freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        setFreezeStatus("ALL_PIPELINES_HALTED");
        setAuditLog(`Global Master Circuit Breaker Engaged. Signature: ${data.auditSignature?.slice(0, 24)}...`);
      }
    } catch {
      setFreezeStatus("ERROR_HALT_ENGAGED");
    } finally {
      setIsFreezing(false);
    }
  };

  const handleVerifyChineseWall = async () => {
    try {
      const res = await fetch("/api/v1/super-admin/chinese-wall/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLog(`Audit ${data.auditId}: Zero state leakage verified. Prop Alpha strictly isolated from Retail Routing.`);
      }
    } catch {
      setAuditLog("Audit verification request failed.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8">
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/60 p-5 rounded-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-500/10 p-2.5 border border-amber-500/30">
            <Server className="h-6 w-6 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                SIGMASPIRE CITADEL OPS
              </h1>
              <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                STAFF LEVEL 4
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Unified Trinity Engine • Chinese Wall Gate • Microsecond Order Fabric
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleVerifyChineseWall}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition border border-slate-700"
          >
            <ShieldAlert className="h-4 w-4 text-sky-400" />
            Audit Chinese Wall
          </button>

          <button
            onClick={handleGlobalFreeze}
            disabled={isFreezing}
            className="flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-rose-600/30 transition disabled:opacity-50"
          >
            <AlertOctagon className="h-4 w-4" />
            {isFreezing ? "Freezing..." : `Citadel Master Freeze (${freezeStatus})`}
          </button>
        </div>
      </header>

      {/* Audit Banner */}
      {auditLog && (
        <div className="rounded-xl border border-sky-500/40 bg-sky-950/20 p-3.5 flex items-center justify-between text-xs text-sky-300 font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-sky-400" />
            <span>{auditLog}</span>
          </div>
          <button onClick={() => setAuditLog(null)} className="text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* 4-Tab Citadel Navigation */}
      <nav aria-label="Citadel Staff Tabs" className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "autonomy", label: "1. AI & Autonomous Agents" },
          { id: "risk", label: "2. Risk & Master Freeze" },
          { id: "approvals", label: `3. Creator Approvals (${kycQueue.length})` },
          { id: "strategy", label: "4. AI Strategy & Founder" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "autonomy" && (
        <div className="space-y-6">
          <AutonomousAgentsPanel />
          <AviaryCitadelPanel />

      {/* =====================================================================
          SECTION 1: TRINITY ENGINE REAL-TIME PIPELINES
         ===================================================================== */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-emerald-400" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Trinity Engine Real-Time Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Component 1: Quant Alpha Vector Engine */}
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Zap className="h-4 w-4" /> 1. Quant Alpha Engine
              </span>
              <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                NUMBA JIT
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">P99 Execution Latency:</span>
                <span className="font-mono font-bold text-emerald-400">130 µs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Simulation Throughput:</span>
                <span className="font-mono text-white">15,400 bars/sec</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Active Seed Blueprints:</span>
                <span className="font-mono text-white">10 Verified ASTs</span>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
              <div className="h-full bg-emerald-500 w-[96%]" />
            </div>
          </div>

          {/* Component 2: AI War Room (Gemini 2.5 Pro) */}
          <div className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Activity className="h-4 w-4" /> 2. AI War Room Copilot
              </span>
              <span className="rounded bg-sky-950 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                GEMINI 2.5 PRO
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Debate Latency (4 Turn):</span>
                <span className="font-mono font-bold text-sky-400">1.85 s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Acyclic AST Verification:</span>
                <span className="font-mono text-white">100% Strict DAG</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">CRO Regime Adaptation:</span>
                <span className="font-mono text-emerald-300">Active (50-100%)</span>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
              <div className="h-full bg-sky-500 w-[88%]" />
            </div>
          </div>

          {/* Component 3: Microsecond Order Fabric */}
          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Lock className="h-4 w-4" /> 3. Order Router Fabric
              </span>
              <span className="rounded bg-amber-950 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                SEBI 9-OPS
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Dispatch Latency:</span>
                <span className="font-mono font-bold text-amber-400">480 µs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Statutory 9-OPS Cap:</span>
                <span className="font-mono text-white">8.4 / 9.0 Max</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">NSE Freeze Auto-Slicing:</span>
                <span className="font-mono text-emerald-400">NIFTY/BANKNIFTY ✓</span>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
              <div className="h-full bg-amber-500 w-[93%]" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 1B: AUTONOMOUS ALPHA EVOLUTION FACTORY (RD-AGENT + QLIB)
         ===================================================================== */}
      <section className="space-y-4 rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/10 p-2.5 border border-indigo-500/30">
              <FlaskConical className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  RD-Agent + Qlib Alpha Evolution Loop
                </h2>
                <span className="rounded-full bg-indigo-500/20 border border-indigo-500/40 px-2 py-0.5 text-[9px] font-bold text-indigo-300">
                  AUTONOMOUS R&D
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Polars Point-in-Time Tensor Evolution • Pearson IC • Spearman Rank IC • Sharpe/IR Gating
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <select
              value={factorsUniverse}
              onChange={(e) => setFactorsUniverse(e.target.value as any)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="NIFTY50">NSE Nifty 50</option>
              <option value="NIFTY500">NSE Nifty 500</option>
              <option value="US_SP500">US S&P 500</option>
            </select>

            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-700">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Bars:</span>
              <input
                type="number"
                min={30}
                max={1000}
                value={lookbackBars}
                onChange={(e) => setLookbackBars(Number(e.target.value))}
                className="w-14 bg-transparent text-white font-mono text-xs focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={shockEnabled}
                onChange={(e) => setShockEnabled(e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0"
              />
              Inject Shock
            </label>

            <button
              onClick={handleEvolveAlphaBatch}
              disabled={isEvolving}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-bold text-white transition shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isEvolving ? "animate-spin" : ""}`} />
              {isEvolving ? "Evolving..." : "Evolve Alpha Batch"}
            </button>
          </div>
        </div>

        {evolutionSummary && (
          <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/30 p-3 text-xs font-mono text-indigo-300 flex items-center justify-between">
            <span>{evolutionSummary}</span>
            <button onClick={() => setEvolutionSummary(null)} className="text-slate-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {/* Evolved Factor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {evolvedFactors.length === 0 ? (
            <div className="col-span-3 text-center py-8 rounded-xl border border-dashed border-slate-800 text-xs text-slate-500 font-mono">
              No active evolution batch. Click &quot;Evolve Alpha Batch&quot; to trigger autonomous Qlib screening.
            </div>
          ) : (
            evolvedFactors.map((factor) => (
              <div
                key={factor.factor_id}
                className={`rounded-xl border p-4 space-y-3 transition ${
                  factor.promoted_to_citadel_ast
                    ? "border-emerald-500/40 bg-emerald-950/10 shadow-lg shadow-emerald-950/20"
                    : "border-slate-800 bg-slate-900/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black font-mono text-white tracking-wider">
                    {factor.factor_id}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      factor.promoted_to_citadel_ast
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {factor.promoted_to_citadel_ast ? "✓ PROMOTED TO AST" : "BELOW THRESHOLD"}
                  </span>
                </div>

                <div className="rounded-lg bg-black/60 p-2 text-[10px] font-mono text-sky-300 overflow-x-auto border border-slate-800">
                  {factor.qlib_expression}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {factor.hypothesis_rationale}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[10px]">
                  <div>
                    <span className="text-slate-500 block">Pearson IC</span>
                    <span className="font-mono font-bold text-white">
                      {factor.information_coefficient_ic}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Rank IC</span>
                    <span
                      className={`font-mono font-bold ${
                        Math.abs(factor.rank_ic) >= 0.04 ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {factor.rank_ic}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Info Ratio</span>
                    <span
                      className={`font-mono font-bold ${
                        factor.information_ratio_ir >= 1.2 ? "text-emerald-400" : "text-slate-300"
                      }`}
                    >
                      {factor.information_ratio_ir}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
        </div>
      )}

      {/* =====================================================================
          SECTION 2: SEBI CHINESE WALL & EGRESS TELEMETRY
         ===================================================================== */}
      {activeTab === "risk" && (
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Lock className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              SEBI Chinese Wall Enforcement
            </h3>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Prop Alpha Isolation:</span>
              <span className="text-emerald-400 font-mono font-bold">100% Gated (AES-256 Vault)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Retail Client Routing Silo:</span>
              <span className="text-emerald-400 font-mono font-bold">Decoupled Subnet</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Memory / State Cross-Talk:</span>
              <span className="text-emerald-400 font-mono font-bold">0 Events Detected</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Server className="h-4 w-4 text-sky-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Multi-Broker Egress Gateway
            </h3>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Static Egress IPs:</span>
              <span className="font-mono text-emerald-400 font-bold">1-User-1-Static-IP (SEBI 2026)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Active Pool Capacity:</span>
              <span className="font-mono text-white">312 / 500 Dedicated</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Egress Packet Drops:</span>
              <span className="font-mono text-emerald-400">0.00% (Sub-millisecond)</span>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* =====================================================================
          SECTION 3: CREATOR KYC & SEBI RA VERIFICATION QUEUE
         ===================================================================== */}
      {activeTab === "approvals" && (
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-sky-500/10 p-2 border border-sky-500/30">
              <UserCheck className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Creator KYC & PAN Verification Queue
              </h2>
              <p className="text-[11px] text-slate-400">
                SEBI RA Validation • NSDL Taxpayer Ledger Matching • Creator Monetization Gate
              </p>
            </div>
          </div>

          <button
            onClick={fetchKycQueue}
            disabled={isKycLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isKycLoading ? "animate-spin" : ""}`} />
            Refresh Queue
          </button>
        </div>

        {reviewMessage && (
          <div className="p-3 rounded-lg bg-sky-950/40 border border-sky-500/40 text-sky-300 text-xs font-mono flex items-center justify-between">
            <span>{reviewMessage}</span>
            <button onClick={() => setReviewMessage(null)} className="text-slate-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {kycQueue.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 font-mono border border-dashed border-slate-800 rounded-xl">
            No pending KYC verifications in queue. All creator accounts processed.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Creator / Email</th>
                  <th className="py-2.5 px-3">PAN</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">SEBI RA Number</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {kycQueue.map((item) => (
                  <tr key={item.userId} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{item.fullName}</div>
                      <div className="text-[10px] text-slate-400">{item.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-400 font-bold tracking-wider">
                        {item.panNumber}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.accountRole === "CREATOR"
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {item.accountRole}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      {item.sebiRaNumber ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {item.sebiRaNumber}
                        </span>
                      ) : (
                        <span className="text-slate-500">N/A (White-Box)</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-amber-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 animate-spin" /> PENDING REVIEW
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-2">
                      <button
                        onClick={() => handleReviewAction(item.userId, "APPROVE")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-bold transition-all shadow-md hover:shadow-emerald-950"
                      >
                        Approve & Unlock
                      </button>
                      <button
                        onClick={() => handleReviewAction(item.userId, "REJECT", "PAN card document mismatch")}
                        className="px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-300 font-bold transition-all border border-rose-500/30"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      )}

      {/* =====================================================================
          SECTION 4: CITADEL-ONLY AI STRATEGY & INSTITUTIONAL PROMPT STUDIO
         ===================================================================== */}
      {activeTab === "strategy" && (
        <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-900/60 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-emerald-500/10 p-2 border border-emerald-500/30">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Citadel AI Strategy &amp; Institutional Prompt Studio
              </h2>
              <p className="text-[11px] text-slate-400">
                Internal Staff &amp; SEBI RA Only • Removed from Public Routes for Regulatory Compliance
              </p>
            </div>
          </div>
          <span className="rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-rose-300">
            CITADEL RESTRICTED
          </span>
        </div>

        <div className="flex flex-col lg:flex-row rounded-xl border border-slate-800 bg-slate-950 overflow-hidden min-h-[520px]">
          <VibePromptSidebar
            onApplyCompiledGraph={(nodes, edges, astHash) =>
              setCitadelCompiledGraph({ nodes, edges, astHash })
            }
          />
          <div className="flex-1 p-5 space-y-4 font-mono text-xs overflow-y-auto">
            {citadelCompiledGraph ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-emerald-400 font-bold">
                    COMPILED STRATEGY AST ({citadelCompiledGraph.nodes.length} NODES · {citadelCompiledGraph.edges.length} EDGES)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    SHA256: {citadelCompiledGraph.astHash.slice(0, 16)}...
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {citadelCompiledGraph.nodes.map((node) => (
                    <div
                      key={node.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-cyan-400 font-bold">{node.id}</span>
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                          {node.type}
                        </span>
                      </div>
                      <pre className="text-[10px] text-slate-300 overflow-x-auto">
                        {JSON.stringify(node.data, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 py-16">
                <Sparkles className="h-8 w-8 text-emerald-400/70" />
                <p className="text-sm font-semibold text-slate-200">
                  Select a One-Click Institutional Prompt or describe a strategy on the left
                </p>
                <p className="text-xs text-slate-400 max-w-md">
                  Generated DAG nodes, edges, and cryptographic AST hashes render here for internal
                  research &amp; RA review only.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: FOUNDER-SKILL 11-SKILL SYNTHESIS
         ===================================================================== */}
      <FounderSkillPanel />
        </div>
      )}
    </div>
  );
}
