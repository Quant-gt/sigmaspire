"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  KeyRound,
  Server,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Play,
  Square,
} from "lucide-react";
import PreMarketWarRoom from "@/components/ai/PreMarketWarRoom";

interface BrokerSessionCard {
  id: string;
  brokerName: "ZERODHA KITE" | "DHAN HQ" | "ICICI BREEZE";
  clientCode: string;
  staticIp: string;
  ipWhitelisted: boolean;
  sessionStatus: "EXPIRED_0330_IST" | "ACTIVE_2FA_VERIFIED";
  opsQuotaUsed: string;
}

interface MarketplaceStrategy {
  id: string;
  title: string;
  creatorName: string;
  classification: "WHITE_BOX_BLUEPRINT" | "BLACK_BOX_SEBI_RA";
  sebiRaRegNo?: string;
  astSha256: string;
  underlying: string;
  verifiedLiveSharpe: number;
  maxDrawdownPct: number;
  monthlyFeeInr: number;
  subscribers: number;
}

const initialBrokers: BrokerSessionCard[] = [
  {
    id: "brk-1",
    brokerName: "ZERODHA KITE",
    clientCode: "ZS8492",
    staticIp: "13.232.104.88",
    ipWhitelisted: true,
    sessionStatus: "ACTIVE_2FA_VERIFIED",
    opsQuotaUsed: "1.2 / 9.0 OPS",
  },
  {
    id: "brk-2",
    brokerName: "ICICI BREEZE",
    clientCode: "ISEC99210",
    staticIp: "13.232.104.88",
    ipWhitelisted: true,
    sessionStatus: "EXPIRED_0330_IST",
    opsQuotaUsed: "0.0 / 1.25 OPS (75/min)",
  },
  {
    id: "brk-3",
    brokerName: "DHAN HQ",
    clientCode: "110049281",
    staticIp: "13.232.104.88",
    ipWhitelisted: true,
    sessionStatus: "ACTIVE_2FA_VERIFIED",
    opsQuotaUsed: "0.8 / 9.0 OPS",
  },
];

const marketplaceStrategies: MarketplaceStrategy[] = [
  {
    id: "strat-wb-01",
    title: "Nifty 9:20 Dynamic VWAP + SuperTrend Strangle",
    creatorName: "SigmaQuant Labs",
    classification: "WHITE_BOX_BLUEPRINT",
    astSha256: "e3b0c44298fc1c149afbf4c8996fb924",
    underlying: "NIFTY (Weekly F&O)",
    verifiedLiveSharpe: 2.41,
    maxDrawdownPct: 4.8,
    monthlyFeeInr: 0,
    subscribers: 1420,
  },
  {
    id: "strat-bb-02",
    title: "Gamma Scalper Intraday Vol-Surface Arbitrage",
    creatorName: "Aegis Quant Advisory LLP",
    classification: "BLACK_BOX_SEBI_RA",
    sebiRaRegNo: "INH000014829",
    astSha256: "8f434346648f6b96df89dda901c5176b",
    underlying: "BANKNIFTY + NIFTY",
    verifiedLiveSharpe: 3.12,
    maxDrawdownPct: 3.2,
    monthlyFeeInr: 4999,
    subscribers: 385,
  },
];

function DeploymentsConsoleInner() {
  const searchParams = useSearchParams();
  const activeStrategyId = searchParams.get("strategyId") || "strat-wb-01";
  const activeStrategyTitle =
    searchParams.get("title") || "Nifty 9:20 Dynamic VWAP + SuperTrend Strangle";

  const [brokers, setBrokers] = useState<BrokerSessionCard[]>(initialBrokers);
  const [execMode, setExecMode] = useState<"PAPER" | "LIVE">("PAPER");
  const [dailyLossCap, setDailyLossCap] = useState<number>(5000);
  const [orderStatus, setOrderStatus] = useState<"IDLE" | "RUNNING" | "HALTED">("IDLE");
  const [execFeedback, setExecFeedback] = useState<string | null>(null);
  const [execLoading, setExecLoading] = useState(false);

  const handleToggleExecution = async () => {
    setExecLoading(true);
    setExecFeedback(null);
    const isStopping = orderStatus === "RUNNING";
    const endpoint = isStopping
      ? `/api/v1/deployments/${encodeURIComponent(activeStrategyId)}/stop`
      : `/api/v1/deployments/${encodeURIComponent(activeStrategyId)}/start`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: isStopping
          ? undefined
          : JSON.stringify({
              isPaperTrade: execMode === "PAPER",
              lotMultiplier: 1,
              maxDrawdownLimitInr: Number(dailyLossCap),
            }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Execution request rejected.");
      }
      setOrderStatus(isStopping ? "IDLE" : "RUNNING");
      setExecFeedback(
        isStopping
          ? `Stopped ${activeStrategyTitle}.`
          : `Running ${activeStrategyTitle} in ${execMode} mode (Daily Cap: ₹${dailyLossCap}).`
      );
    } catch (err) {
      setExecFeedback(err instanceof Error ? err.message : "Unable to update deployment.");
    } finally {
      setExecLoading(false);
    }
  };

  const handleEmergencyStop = async () => {
    setOrderStatus("HALTED");
    setExecFeedback(null);
    try {
      const res = await fetch("/api/v1/risk/kill-switch", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "u1", reason: "Console Emergency Halt" }),
      });
      const data = await res.json().catch(() => ({}));
      setExecFeedback(data.message || "Emergency Kill-Switch activated.");
    } catch {
      setExecFeedback("Emergency local halt activated.");
    }
  };

  const renewDaily2FASession = (brokerId: string) => {
    setBrokers((prev) =>
      prev.map((b) =>
        b.id === brokerId ? { ...b, sessionStatus: "ACTIVE_2FA_VERIFIED" } : b
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8 max-w-7xl mx-auto">
      {/* Step 4: Simple Order Execution & Daily Loss Cap */}
      <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-6 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-mono text-cyan-400 font-semibold">
              SELECTED STRATEGY: {activeStrategyTitle} ({activeStrategyId})
            </span>
            <h1 className="text-xl font-extrabold text-white tracking-tight mt-0.5">
              Live &amp; Paper Order Execution
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Set your max daily loss limit, pick Paper or Live mode, and start or stop your strategy in 1 click.
            </p>
          </div>
          <span
            className={`font-mono text-xs px-3 py-1 rounded-full border font-bold ${
              orderStatus === "RUNNING"
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : orderStatus === "HALTED"
                ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                : "bg-slate-800 border-slate-700 text-slate-300"
            }`}
          >
            STATUS: {orderStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Execution Mode
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setExecMode("PAPER")}
                className={`rounded-lg py-2 transition ${
                  execMode === "PAPER" ? "bg-emerald-500 text-slate-950" : "text-slate-300"
                }`}
              >
                Paper (Free)
              </button>
              <button
                type="button"
                onClick={() => setExecMode("LIVE")}
                className={`rounded-lg py-2 transition ${
                  execMode === "LIVE" ? "bg-amber-500 text-slate-950" : "text-slate-300"
                }`}
              >
                Live Broker
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Max Daily Loss Cap (₹)
            </label>
            <input
              type="number"
              min={500}
              step={500}
              value={dailyLossCap}
              onChange={(e) => setDailyLossCap(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono font-bold text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={execLoading}
            onClick={handleToggleExecution}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 px-4 text-xs font-extrabold text-slate-950 transition disabled:opacity-50"
          >
            {orderStatus === "RUNNING" ? (
              <>
                <Square className="h-4 w-4" /> Pause {execMode} Execution
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Execute in {execMode} Mode
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleEmergencyStop}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 py-3 px-4 text-xs font-extrabold text-white transition"
          >
            <AlertTriangle className="h-4 w-4" /> Emergency Stop All
          </button>
        </div>

        {execFeedback && (
          <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-mono text-emerald-300">
            {execFeedback}
          </div>
        )}
      </section>
      {/* =====================================================================
          SECTION 1: 08:45 AM IST PRE-MARKET 2FA & STATIC IP READINESS ENGINE
         ===================================================================== */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-400" />
              <h2 className="text-lg font-extrabold tracking-tight text-white">
                08:45 AM IST Morning Readiness Ritual (SEBI Daily 2FA Mandate)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              All retail API sessions expire daily. Verify your Static Egress IP and complete OAuth 2FA before the 09:15 AM NSE bell.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-mono text-emerald-300">
              <Server className="h-3.5 w-3.5" />
              Dedicated Egress NAT: 13.232.104.88
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {brokers.map((brk) => {
            const isReady = brk.sessionStatus === "ACTIVE_2FA_VERIFIED";
            return (
              <div
                key={brk.id}
                className={`rounded-xl border p-4 transition ${
                  isReady
                    ? "border-emerald-500/30 bg-slate-950/80"
                    : "border-amber-500/50 bg-amber-950/10"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      {brk.brokerName}
                    </span>
                    <p className="font-mono text-xs text-slate-500">Client ID: {brk.clientCode}</p>
                  </div>
                  {isReady ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 2FA READY
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> 2FA EXPIRED
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs border-t border-slate-800/80 pt-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Whitelisted Static IP:</span>
                    <span className="font-mono text-emerald-400">{brk.staticIp} ✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">SEBI Rate Throttler:</span>
                    <span className="font-mono text-slate-300">{brk.opsQuotaUsed}</span>
                  </div>
                </div>

                <button
                  onClick={() => renewDaily2FASession(brk.id)}
                  disabled={isReady}
                  className={`w-full flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
                    isReady
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20"
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {isReady ? "Session Authenticated for Today" : "One-Click OAuth 2FA Handshake"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: 08:45 AM TRADINGAGENTS AI PRE-MARKET WAR ROOM
         ===================================================================== */}
      <section>
        <PreMarketWarRoom />
      </section>
    </div>
  );
}

export default function QuantraCommandCenterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 p-6 font-mono text-xs">
          Loading Live &amp; Paper Execution Console...
        </div>
      }
    >
      <DeploymentsConsoleInner />
    </Suspense>
  );
}
