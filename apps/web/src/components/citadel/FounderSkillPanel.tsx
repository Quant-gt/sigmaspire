"use client";

import React, { useState } from "react";
import { Briefcase, TrendingUp, Users, DollarSign, ShieldAlert, Play } from "lucide-react";

interface FounderSynthesisData {
  feature_or_tier_name: string;
  target_market: string;
  skill_01_board_votes: Array<{
    lens: string;
    score_out_of_10: number;
    verdict: string;
    fatal_risk_flagged: string;
    mandatory_condition: string;
  }>;
  skill_02_competitor_gap: Record<string, string>;
  skill_03_consumer_panel_100: Array<{
    segment: string;
    sample_size: number;
    simulated_buy_rate_upper_bound_pct: number;
    top_objection_code: string;
    representative_buyer_quote: string;
    flip_condition: string;
  }>;
  skill_04_van_westendorp_pricing: {
    currency: string;
    optimal_price_point_opp: number;
    acceptable_price_range: string;
  };
  skill_05_offer_stack_retest_lift_pct: number;
  skill_06_cfo_unit_economics: {
    gross_margin_pct: number;
    breakeven_active_subscribers: number;
    year_1_projected_net_operating_inr: string | number;
    computed_plan_verdict: string;
  };
}

export function FounderSkillPanel() {
  const [tierName, setTierName] = useState("SigmaSpire Pro Trader Console");
  const [targetMarket, setTargetMarket] = useState("INDIA_FNO_PRO_TRADERS");
  const [price, setPrice] = useState("2499");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FounderSynthesisData | null>(null);

  const runSynthesis = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token =
        typeof window !== "undefined" ? sessionStorage.getItem("citadel_token") : null;
      const params = new URLSearchParams({
        feature_or_tier_name: tierName,
        target_market: targetMarket,
        proposed_price: price,
      });
      const res = await fetch(`/api/v1/citadel/founder-skill/pressure-test?${params.toString()}`, {
        method: "POST",
        credentials: "include",
        headers: token ? { "X-Citadel-Token": token } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Founder-Skill execution failed.");
      }
      const data: FounderSynthesisData = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to run Founder-Skill.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-amber-500/30 bg-slate-900/60 p-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-amber-500/10 p-2 border border-amber-500/30">
            <Briefcase className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Founder-Skill 11-Skill Synthesis
            </h2>
            <p className="text-[11px] text-slate-400">
              Board Lenses • Competitor Gap • 100-Buyer Panel • Van Westendorp Pricing • CFO Unit Economics
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-300">
          INTERNAL STRATEGY ENGINE
        </span>
      </div>

      <form onSubmit={runSynthesis} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-mono text-slate-300 mb-1">
            Feature / Tier Name
          </label>
          <input
            type="text"
            required
            value={tierName}
            onChange={(e) => setTierName(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-300 mb-1">
            Target Market
          </label>
          <select
            value={targetMarket}
            onChange={(e) => setTargetMarket(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
          >
            <option value="INDIA_FNO_PRO_TRADERS">India F&amp;O Pro Traders</option>
            <option value="SEBI_REGISTERED_RAS">SEBI Registered RAs</option>
            <option value="US_0DTE_OPTIONS_TRADERS">US 0DTE Options Traders</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-300 mb-1">
            Proposed Monthly Price
          </label>
          <input
            type="text"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:border-amber-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 px-4 text-xs font-extrabold text-slate-950 transition disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5" />
          {loading ? "Running 11 Skills..." : "Run 11-Skill Synthesis"}
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="space-y-4 pt-2">
          {/* Board Votes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {result.skill_01_board_votes.map((vote) => (
              <div key={vote.lens} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-300">{vote.lens}</span>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300 font-mono">
                    {vote.score_out_of_10}/10 · {vote.verdict}
                  </span>
                </div>
                <p className="text-[11px] text-rose-300">Risk: {vote.fatal_risk_flagged}</p>
                <p className="text-[11px] text-slate-300">Condition: {vote.mandatory_condition}</p>
              </div>
            ))}
          </div>

          {/* Pricing + CFO + Offer Lift */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <TrendingUp className="h-4 w-4" /> Van Westendorp Pricing
              </div>
              <div className="text-white font-bold pt-1">
                {result.skill_04_van_westendorp_pricing.acceptable_price_range}
              </div>
              <div className="text-[11px] text-slate-400">
                Offer Stack Retest Lift: +{result.skill_05_offer_stack_retest_lift_pct}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <DollarSign className="h-4 w-4" /> CFO Unit Economics
              </div>
              <div className="text-white font-bold pt-1">
                Verdict: {result.skill_06_cfo_unit_economics.computed_plan_verdict} ({result.skill_06_cfo_unit_economics.gross_margin_pct}% margin)
              </div>
              <div className="text-[11px] text-slate-400">
                Breakeven: {result.skill_06_cfo_unit_economics.breakeven_active_subscribers} active subscribers
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-sky-400 font-bold">
                <Users className="h-4 w-4" /> 100-Buyer Panel Top Segment
              </div>
              {result.skill_03_consumer_panel_100[0] && (
                <>
                  <div className="text-white font-bold pt-1">
                    Buy Rate: {result.skill_03_consumer_panel_100[0].simulated_buy_rate_upper_bound_pct}% ({result.skill_03_consumer_panel_100[0].top_objection_code})
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Flip: {result.skill_03_consumer_panel_100[0].flip_condition}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
