"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Lock, Eye, GitFork, Award, Activity } from "lucide-react";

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

const fallbackStrategies: MarketplaceStrategy[] = [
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

export default function MarketplacePage() {
  const [selectedTab, setSelectedTab] = useState<"ALL" | "WHITE_BOX" | "BLACK_BOX">("ALL");
  const [strategies, setStrategies] = useState<MarketplaceStrategy[]>(fallbackStrategies);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/marketplace/listings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.listings?.length) {
          setStrategies(data.listings);
        }
      })
      .catch(() => {
        // Keep fallback strategies if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStrategies = strategies.filter((s) => {
    if (selectedTab === "WHITE_BOX") return s.classification === "WHITE_BOX_BLUEPRINT";
    if (selectedTab === "BLACK_BOX") return s.classification === "BLACK_BOX_SEBI_RA";
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-8 max-w-7xl mx-auto">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-sky-400" />
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                Strategy Templates &amp; SEBI RA Marketplace
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Fork transparent white-box blueprints into your builder or deploy SEBI RA verified strategies in 1 click.
            </p>
          </div>

          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setSelectedTab("ALL")}
              className={`px-3 py-1.5 rounded-md transition ${
                selectedTab === "ALL" ? "bg-slate-800 text-white" : "text-slate-400"
              }`}
            >
              All Strategies
            </button>
            <button
              onClick={() => setSelectedTab("WHITE_BOX")}
              className={`px-3 py-1.5 rounded-md transition ${
                selectedTab === "WHITE_BOX" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400"
              }`}
            >
              White-Box Blueprints
            </button>
            <button
              onClick={() => setSelectedTab("BLACK_BOX")}
              className={`px-3 py-1.5 rounded-md transition ${
                selectedTab === "BLACK_BOX" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              SEBI RA Vaults
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredStrategies.map((strat) => {
            const isWhiteBox = strat.classification === "WHITE_BOX_BLUEPRINT";
            const deployHref = `/deployments?strategyId=${encodeURIComponent(strat.id)}&title=${encodeURIComponent(strat.title)}`;
            return (
              <div
                key={strat.id}
                className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {isWhiteBox ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
                        <Eye className="h-3.5 w-3.5" /> WHITE-BOX (Open Logic)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-3 py-0.5 text-[11px] font-bold text-indigo-300">
                        <Lock className="h-3.5 w-3.5" /> SEBI RA ({strat.sebiRaRegNo})
                      </span>
                    )}
                    <span className="font-mono text-[11px] text-slate-500">
                      AST: {strat.astSha256.slice(0, 10)}...
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-white mb-1">{strat.title}</h2>
                  <p className="text-xs text-slate-400 mb-4">
                    By <span className="text-slate-200 font-semibold">{strat.creatorName}</span> •{" "}
                    <span className="text-sky-400 font-mono">{strat.underlying}</span>
                  </p>

                  <div className="grid grid-cols-3 gap-3 rounded-lg bg-slate-900/90 p-3 border border-slate-800/80 mb-4">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 block">Verified Sharpe</span>
                      <span className="font-mono text-sm font-bold text-emerald-400 flex items-center gap-1">
                        <Activity className="h-3.5 w-3.5" /> {strat.verifiedLiveSharpe}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 block">Max Drawdown</span>
                      <span className="font-mono text-sm font-bold text-rose-400">-{strat.maxDrawdownPct}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 block">Active Traders</span>
                      <span className="font-mono text-sm font-bold text-slate-200">{strat.subscribers}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 block">Access Tier</span>
                    <span className="text-sm font-extrabold text-white">
                      {strat.monthlyFeeInr === 0 ? "FREE TEMPLATE" : `₹${strat.monthlyFeeInr}/mo`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isWhiteBox && (
                      <Link
                        href="/studio/demo-vwap"
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-100 transition"
                      >
                        <GitFork className="h-3.5 w-3.5" />
                        Customize
                      </Link>
                    )}
                    <Link
                      href={deployHref}
                      className="flex items-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition"
                    >
                      <Award className="h-4 w-4" />
                      Deploy Strategy →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
