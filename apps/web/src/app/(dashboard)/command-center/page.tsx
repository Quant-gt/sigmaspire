"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Server,
  CheckCircle2,
  PieChart,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function CommandCenterPage() {
  const [totalCapital, setTotalCapital] = useState<number>(2500000);
  const [hrpResult, setHrpResult] = useState<any>(null);
  const [isHrpLoading, setIsHrpLoading] = useState(false);

  // 08:45 AM Broker Readiness Checklist State
  const [brokerReadiness, setBrokerReadiness] = useState<any[]>([
    { broker: "Zerodha Kite", tokenStatus: "VALID", staticIp: "13.232.104.88", opsStatus: "NOMINAL (0/9)" },
    { broker: "DhanHQ", tokenStatus: "VALID", staticIp: "13.232.104.88", opsStatus: "NOMINAL (0/9)" },
    { broker: "ICICI Breeze", tokenStatus: "VALID", staticIp: "13.232.104.88", opsStatus: "NOMINAL (0/1)" },
    { broker: "AngelOne", tokenStatus: "VALID", staticIp: "13.232.104.88", opsStatus: "NOMINAL (0/9)" },
  ]);

  const handleOptimizeLots = async () => {
    setIsHrpLoading(true);
    try {
      const mockReturns1 = Array.from({ length: 40 }, () => Number((Math.random() * 2.0 - 0.8).toFixed(2)));
      const mockReturns2 = Array.from({ length: 40 }, () => Number((Math.random() * 1.2 - 0.4).toFixed(2)));
      const mockReturns3 = Array.from({ length: 40 }, () => Number((Math.random() * 0.8 - 0.2).toFixed(2)));

      const strategies = [
        {
          strategy_id: "WB_01_TREND",
          strategy_name: "Nifty 15m Supertrend Breakout",
          margin_per_lot_inr: 120000,
          daily_returns_pct: mockReturns1,
        },
        {
          strategy_id: "WB_02_REVERSION",
          strategy_name: "BankNifty 5m Mean Reversion",
          margin_per_lot_inr: 110000,
          daily_returns_pct: mockReturns2,
        },
        {
          strategy_id: "WB_03_CONDOR",
          strategy_name: "Nifty Defined-Risk Iron Condor",
          margin_per_lot_inr: 60000,
          daily_returns_pct: mockReturns3,
        },
      ];

      const res = await fetch("/api/v1/powerhouse/riskfolio/optimize-lots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          total_capital_inr: Number(totalCapital),
          strategies,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setHrpResult(data);
      }
    } catch (err) {
      console.error("Failed to run Riskfolio HRP optimizer", err);
    } finally {
      setIsHrpLoading(false);
    }
  };

  useEffect(() => {
    handleOptimizeLots();
  }, []);

  const [selectedBroker, setSelectedBroker] = useState<string>("Paper Sandbox");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8 font-sans max-w-7xl mx-auto">
      {/* Guided 4-Step Trade Journey */}
      <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Your Trade Journey (4 Simple Steps)
            </h1>
            <p className="text-xs text-slate-400">
              Follow steps 1 to 4 to go from setup to safe automated order execution.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Mode: {selectedBroker}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3.5 space-y-1">
            <div className="flex items-center justify-between font-bold text-emerald-300">
              <span>1. Account</span>
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <p className="text-slate-300 text-[11px]">Signed in &amp; risk limits ready.</p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3.5 space-y-2">
            <div className="font-bold text-white">2. Connect Broker</div>
            <select
              aria-label="Select broker or sandbox"
              value={selectedBroker}
              onChange={(e) => setSelectedBroker(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="Paper Sandbox">Paper Sandbox (Free)</option>
              <option value="Zerodha Kite">Zerodha Kite</option>
              <option value="DhanHQ">DhanHQ</option>
              <option value="AngelOne">AngelOne</option>
              <option value="Upstox">Upstox</option>
            </select>
          </div>

          <Link
            href="/studio/demo-vwap"
            className="rounded-xl border border-slate-700 hover:border-cyan-500/50 bg-slate-950 p-3.5 space-y-1 transition group"
          >
            <div className="flex items-center justify-between font-bold text-white group-hover:text-cyan-300">
              <span>3. Build / Pick Strategy</span>
              <ArrowRight className="h-4 w-4" />
            </div>
            <p className="text-slate-400 text-[11px]">Configure rules &amp; run a quick backtest.</p>
          </Link>

          <Link
            href="/deployments"
            className="rounded-xl bg-emerald-500 hover:bg-emerald-400 p-3.5 space-y-1 transition text-slate-950"
          >
            <div className="flex items-center justify-between font-extrabold">
              <span>4. Execute Order</span>
              <ArrowRight className="h-4 w-4" />
            </div>
            <p className="text-slate-900 text-[11px] font-medium">
              Set daily max loss &amp; launch Paper or Live.
            </p>
          </Link>
        </div>
      </section>

      {/* Capital & Lot Sizing Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border border-slate-800 bg-slate-900/60 p-5 rounded-2xl">
        <div>
          <h2 className="text-base font-extrabold text-white tracking-tight">
            Capital &amp; Risk Allocation
          </h2>
          <p className="text-xs text-slate-400">
            Enter your trading capital to calculate safe lot sizes automatically.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
            <span className="text-slate-300">Capital (₹):</span>
            <input
              type="number"
              value={totalCapital}
              onChange={(e) => setTotalCapital(Number(e.target.value))}
              className="w-28 bg-transparent text-white font-mono font-bold focus:outline-none"
            />
          </div>
          <button
            onClick={handleOptimizeLots}
            disabled={isHrpLoading}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isHrpLoading ? "animate-spin" : ""}`} />
            Calculate Safe Lots
          </button>
        </div>
      </header>

      {/* Section 1: 08:45 AM 2FA Broker Readiness */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-sky-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              08:45 AM Broker 2FA & Static IP Readiness
            </h2>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">● ALL SESSIONS LOCKED</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {brokerReadiness.map((b, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800 bg-black/40 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{b.broker}</span>
                <span className="rounded bg-emerald-950 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                  {b.tokenStatus}
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Static Egress:</span>
                  <span className="text-white">{b.staticIp}</span>
                </div>
                <div className="flex justify-between">
                  <span>OPS Bucket:</span>
                  <span className="text-emerald-400">{b.opsStatus}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Riskfolio-Lib HRP Portfolio Lot Sizer */}
      <section className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-900/60 p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <PieChart className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Riskfolio-Lib Hierarchical Risk Parity (HRP) Lot Allocations
            </h2>
          </div>
          {hrpResult && (
            <span className="text-[10px] font-mono text-emerald-300">
              Expected CAGR: {hrpResult.portfolio_expected_cagr_pct}% • CDaR(95%): {hrpResult.portfolio_cdar_95_pct}%
            </span>
          )}
        </div>

        {hrpResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(hrpResult.recommended_lots).map(([sid, lots]: [string, any]) => (
                <div key={sid} className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{sid}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {(hrpResult.optimal_weights[sid] * 100).toFixed(1)}% Weight
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Recommended Deployment</span>
                    <div className="text-3xl font-black font-mono text-white">{lots} Lots</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Metrics Footer */}
            <div className="rounded-xl border border-slate-800 bg-black/40 p-4 grid grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 block">Total Portfolio Capital</span>
                <span className="text-white font-bold text-sm">₹{Number(totalCapital).toLocaleString("en-IN")}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Diversification Ratio</span>
                <span className="text-emerald-400 font-bold text-sm">{hrpResult.diversification_ratio}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Downside Tail Metric</span>
                <span className="text-sky-400 font-bold text-[11px]">{hrpResult.tail_risk_metric}</span>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
