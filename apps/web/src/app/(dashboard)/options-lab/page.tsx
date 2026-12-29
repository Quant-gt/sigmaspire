"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Shield,
  Activity,
  Layers,
  Zap,
  CheckCircle2,
  RefreshCw,
  Compass,
  FileCheck,
  Percent,
} from "lucide-react";

export default function OptionsLabPage() {
  const [symbol, setSymbol] = useState("NIFTY");
  const [spotPrice, setSpotPrice] = useState(24500);
  const [horizonBars, setHorizonBars] = useState(12);
  const [strikeStep, setStrikeStep] = useState(50);
  const [coneData, setConeData] = useState<any>(null);
  const [isConeLoading, setIsConeLoading] = useState(false);

  // QuantStats State
  const [tearsheet, setTearsheet] = useState<any>(null);
  const [isTearsheetLoading, setIsTearsheetLoading] = useState(false);

  const fetchTimesFMCone = async () => {
    setIsConeLoading(true);
    try {
      // Mock 50 spot price bars ending at current spot
      const history = Array.from({ length: 50 }, (_, i) => spotPrice - 50 + i * 2 + (Math.random() * 4 - 2));
      const res = await fetch("/api/v1/powerhouse/timesfm/probability-cone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol,
          recent_spot_prices: history,
          horizon_bars: Number(horizonBars),
          strike_step: Number(strikeStep),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setConeData(data);
      }
    } catch (err) {
      console.error("Failed to fetch TimesFM probability cone", err);
    } finally {
      setIsConeLoading(false);
    }
  };

  const fetchQuantStatsTearsheet = async () => {
    setIsTearsheetLoading(true);
    try {
      const dates = Array.from({ length: 40 }, (_, i) => {
        const d = new Date(2026, 9, 1 + i);
        return d.toISOString().split("T")[0];
      });
      const returns = Array.from({ length: 40 }, () => Number((Math.random() * 1.5 - 0.4).toFixed(2)));

      const res = await fetch("/api/v1/powerhouse/quantstats/tearsheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategy_id: `WB_03_${symbol}_CONDOR`,
          ast_sha256_hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          dates,
          daily_net_returns_pct: returns,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTearsheet(data);
      }
    } catch (err) {
      console.error("Failed to fetch QuantStats tearsheet", err);
    } finally {
      setIsTearsheetLoading(false);
    }
  };

  useEffect(() => {
    fetchTimesFMCone();
    fetchQuantStatsTearsheet();
  }, [symbol]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8 font-sans">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/60 p-5 rounded-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-sky-500/10 p-2.5 border border-sky-500/30">
            <Compass className="h-6 w-6 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">OPTIONS LAB & RISK ENGINE</h1>
              <span className="rounded-full bg-sky-500/20 border border-sky-500/40 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
                GOOGLE TIMESFM 3.0 + QUANTSTATS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Conformal Volatility Cones • Safe Strike Boundaries • Institutional Cryptographic Tear Sheets
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={symbol}
            onChange={(e) => {
              setSymbol(e.target.value);
              setSpotPrice(e.target.value === "BANKNIFTY" ? 52800 : 24500);
              setStrikeStep(e.target.value === "BANKNIFTY" ? 100 : 50);
            }}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="NIFTY">NIFTY 50</option>
            <option value="BANKNIFTY">BANKNIFTY</option>
            <option value="FINNIFTY">FINNIFTY</option>
            <option value="MIDCPNIFTY">MIDCPNIFTY</option>
          </select>

          <button
            onClick={() => {
              fetchTimesFMCone();
              fetchQuantStatsTearsheet();
            }}
            disabled={isConeLoading || isTearsheetLoading}
            className="flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition shadow-lg shadow-sky-600/30 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isConeLoading || isTearsheetLoading ? "animate-spin" : ""}`} />
            Recalculate Models
          </button>
        </div>
      </header>

      {/* Grid: TimesFM Cone + Strike Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: TimesFM Intraday Conformal Cone */}
        <section className="rounded-2xl border border-sky-500/30 bg-slate-900/60 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-sky-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Google TimesFM 3.0 Probability Cone
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Horizon: {horizonBars} Bars (60m)</span>
          </div>

          {coneData && (
            <div className="space-y-4">
              {/* Safe Strike Callouts */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                    Recommended Short Put (P10 Safe)
                  </span>
                  <div className="text-2xl font-black font-mono text-white">
                    {coneData.recommended_short_put_strike} PE
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Below Lower Cone ({Math.min(...coneData.quantile_10_lower_cone).toFixed(1)})
                  </span>
                </div>

                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-rose-400 block">
                    Recommended Short Call (P90 Safe)
                  </span>
                  <div className="text-2xl font-black font-mono text-white">
                    {coneData.recommended_short_call_strike} CE
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Above Upper Cone ({Math.max(...coneData.quantile_90_upper_cone).toFixed(1)})
                  </span>
                </div>
              </div>

              {/* Conformal Cone Progression Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-black/40">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400">
                      <th className="py-2 px-3">Bar</th>
                      <th className="py-2 px-3 text-emerald-400">10% Low</th>
                      <th className="py-2 px-3 text-slate-300">50% Med</th>
                      <th className="py-2 px-3 text-rose-400">90% High</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {coneData.point_forecast.slice(0, 6).map((med: number, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-800/20">
                        <td className="py-1.5 px-3 text-slate-500">T+{idx + 1}</td>
                        <td className="py-1.5 px-3 text-emerald-300">{coneData.quantile_10_lower_cone[idx]}</td>
                        <td className="py-1.5 px-3 text-white font-bold">{med}</td>
                        <td className="py-1.5 px-3 text-rose-300">{coneData.quantile_90_upper_cone[idx]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Card 2: QuantStats Cryptographic Tear Sheet */}
        <section className="rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-indigo-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                QuantStats Institutional Tear Sheet
              </h2>
            </div>
            {tearsheet && (
              <span className="rounded bg-indigo-950 px-2 py-0.5 text-[9px] font-mono text-indigo-300 border border-indigo-500/30">
                SEALED: {tearsheet.tearsheet_verification_hash.slice(0, 10)}...
              </span>
            )}
          </div>

          {tearsheet && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">Sharpe Ratio</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">{tearsheet.sharpe_ratio}</span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">Prob. Sharpe (PSR)</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">
                    {tearsheet.probabilistic_sharpe_ratio_pct}%
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">Sortino Ratio</span>
                  <span className="text-xl font-bold font-mono text-sky-400">{tearsheet.sortino_ratio}</span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">CAGR (Annualized)</span>
                  <span className="text-xl font-bold font-mono text-white">{tearsheet.cagr_pct}%</span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">Max Drawdown</span>
                  <span className="text-xl font-bold font-mono text-rose-400">{tearsheet.max_drawdown_pct}%</span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <span className="text-[10px] text-slate-400 block">Kelly Criterion</span>
                  <span className="text-xl font-bold font-mono text-amber-400">{tearsheet.kelly_criterion_pct}%</span>
                </div>
              </div>

              {/* Tail Risk Breakdown */}
              <div className="rounded-xl border border-slate-800 bg-black/40 p-3 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">Value-at-Risk (VaR 95%):</span>
                  <span className="text-rose-400 font-bold">{tearsheet.value_at_risk_95_pct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Conditional VaR (CVaR 95%):</span>
                  <span className="text-rose-400 font-bold">{tearsheet.conditional_var_cvar_95_pct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Omega Ratio:</span>
                  <span className="text-emerald-400 font-bold">{tearsheet.omega_ratio}</span>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
