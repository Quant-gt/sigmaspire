"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";
import {
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Scale,
  Power,
  Cpu,
  Link2,
} from "lucide-react";

export default function InstitutionalLandingPage() {
  const [selectedStrategy, setSelectedStrategy] = useState(1);

  const strategies = [
    {
      name: "Volume-Weighted Breakout",
      segment: "NIFTY 50 Options",
      timeframe: "1-Min Candles",
      maxRisk: "₹1,500 / lot",
      exitTiming: "15:15 IST Auto",
      sample: "2024-2026",
      description:
        "Systematic intraday trend framework detecting session VWAP dispersion with automatic 25% stop-loss brackets.",
    },
    {
      name: "Central Pivot Range (CPR) Breakout",
      segment: "BANKNIFTY Pivots",
      timeframe: "1-Min Candles",
      maxRisk: "₹2,000 / lot",
      exitTiming: "15:15 IST Auto",
      sample: "2024-2026",
      badge: "Popular",
      description:
        "Trades high-momentum breaks above Top Central (TC) or below Bottom Central (BC) with Supertrend trailing stops.",
    },
    {
      name: "Systematic Theta Harvest",
      segment: "Weekly Expiry Strangle",
      timeframe: "Expiry Days",
      maxRisk: "₹2,500 / lot",
      exitTiming: "15:10 IST Auto",
      sample: "2024-2026",
      description:
        "Non-directional options premium decay framework on weekly expiry sessions with dynamic strike reallocation.",
    },
  ];

  const brokers = [
    { name: "Zerodha", sub: "Kite Connect", note: "1-Click Login" },
    { name: "Dhan", sub: "DhanHQ v2", note: "Zero Latency" },
    { name: "Angel One", sub: "SmartAPI", note: "TOTP Instant" },
    { name: "Upstox", sub: "Upstox Pro", note: "Direct Route" },
    { name: "Groww", sub: "Fast Token", note: "Active Sync" },
    { name: "Interactive Brokers", sub: "TWS / CP API", note: "US & Global" },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* 1. MANDATORY SEBI RISK DISCLOSURE ON DERIVATIVES (F&O) */}
      <aside
        className="border-b border-amber-500/20 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-200/90"
        aria-label="Regulatory Risk Disclosure"
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-center md:text-left">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>SEBI Mandated F&O Risk Disclosure:</strong> 9 out of 10 individual traders in equity Futures &
              Options incurred net losses (avg loss ₹50,000). Transaction costs add 15% to 50% on top of net trading
              results.
            </span>
          </div>
          <a href="#sebi-disclosure" className="underline text-amber-300 hover:text-white shrink-0 font-medium">
            Read Full Circular
          </a>
        </div>
      </aside>

      {/* 2. NAVBAR */}
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#070B14]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center">
            <SigmaSpireLogo variant="full" size="sm" glow={false} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300 font-medium" aria-label="Main Navigation">
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
              How It Works
            </a>
            <a href="#strategies" className="hover:text-emerald-400 transition-colors">
              Strategy Blueprints
            </a>
            <a href="#brokers" className="hover:text-emerald-400 transition-colors">
              Broker Gateway
            </a>
            <a href="#risk-circuit" className="hover:text-emerald-400 transition-colors">
              Risk Circuit
            </a>
            <a href="#compliance" className="hover:text-emerald-400 transition-colors">
              SEBI Compliance
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/marketplace"
              className="hidden sm:inline-flex px-3.5 py-2 text-xs md:text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Templates
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs md:text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-all shadow-sm shadow-emerald-500/20"
            >
              Sign In / Start
            </Link>
          </div>
        </div>
      </header>

      {/* 3. HERO: INSTITUTIONAL & REASSURING */}
      <main>
        <section className="relative px-6 pt-16 pb-20 md:pt-24 md:pb-28 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-950/40 text-emerald-300 text-xs font-medium mb-6">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Non-Custodial Algorithmic Execution • Your Capital Never Leaves Your Broker</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.12] mb-6">
            Systematic Trading. <br />
            <span className="text-emerald-400">Automated Risk Protection.</span>
          </h1>

          <p className="text-base md:text-lg text-slate-200 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
            Execute rule-based options and equity strategies directly inside your Zerodha, Dhan, Angel One, or Upstox
            account. Remove emotional hesitation with automated stop-losses and hard daily loss caps.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/25"
            >
              <span>Start Free Paper Sandbox</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#brokers"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-slate-900/80 px-6 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-all"
            >
              <Link2 className="h-4 w-4 text-emerald-400" />
              <span>Connect Broker in 60s</span>
            </a>
          </div>

          {/* 3 Value Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-4xl mx-auto">
            <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-sm">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1.5">100% Non-Custodial</h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                We never touch your funds. Trades execute directly inside your existing demat and trading account via
                official broker APIs.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-sm">
              <div className="h-10 w-10 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
                <AlertOctagon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1.5">Daily Max Loss Circuit</h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Set a hard loss cap (e.g. ₹3,000). The moment intraday drawdown hits your limit, all open legs are squared
                off and trading locks.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526]/80 backdrop-blur-sm">
              <div className="h-10 w-10 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mb-3">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1.5">Sub-Second Execution</h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Fast order generation without emotional panic or overtrading. Signals execute with microsecond discipline
                upon candle close.
              </p>
            </div>
          </div>
        </section>

        {/* 4. LIVE BROKER MATRIX */}
        <section id="brokers" className="py-16 border-t border-white/10 bg-[#070B14] px-6">
          <div className="max-w-5xl mx-auto text-center">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2 block font-semibold">
              Regulated Broker Connectivity
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Connect Your Favorite Broker</h2>
            <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto mb-10">
              Direct OAuth login. No shared credentials. Instant live webhook synchronization.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {brokers.map((b) => (
                <div
                  key={b.name}
                  className="p-4 rounded-xl border border-white/10 bg-[#0E1526] text-center hover:border-emerald-500/30 transition-all"
                >
                  <div className="font-bold text-white text-sm mb-1">{b.name}</div>
                  <span className="text-[10px] text-emerald-400 font-mono block">{b.sub}</span>
                  <span className="text-[10px] text-slate-400">{b.note}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section id="how-it-works" className="py-20 border-t border-white/10 bg-[#0E1526]/50 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2 block font-semibold">
                Frictionless Workflow
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">How Systematic Execution Works</h2>
              <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto">
                From selection to automated execution in three structured stages.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526] relative">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold font-mono flex items-center justify-center mb-4 text-sm">
                  01
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Select or Build Logic</h3>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  Pick a pre-configured systematic strategy blueprint (CPR, Supertrend, or Strangle) or construct your own
                  visual rule DAG without writing boilerplate code.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526] relative">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold font-mono flex items-center justify-center mb-4 text-sm">
                  02
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Define Risk Boundaries</h3>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  Specify your lot sizing, per-leg stop loss (e.g. 25%), trailing threshold, and daily loss circuit limit.
                  The system enforces these parameters with machine precision.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526] relative">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold font-mono flex items-center justify-center mb-4 text-sm">
                  03
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Live Automated Routing</h3>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  At signal trigger, verified orders are routed to your broker with assigned Algo IDs. Automatically squares
                  off at 15:15 IST without manual intervention.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. STRATEGIES WITH SEBI DISCLAIMERS */}
        <section id="strategies" className="py-20 px-6 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2 block font-semibold">
              Quantitative Frameworks
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Systematic Strategy Blueprints</h2>
            <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto">
              Audited technical rule sets designed for index options and equity momentum.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {strategies.map((strat, idx) => (
              <div
                key={strat.name}
                className={`p-6 rounded-2xl border bg-[#0E1526] flex flex-col justify-between transition-all ${
                  strat.badge ? "border-emerald-500/40 shadow-lg shadow-emerald-500/5" : "border-white/10 hover:border-emerald-500/30"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 text-[11px] font-medium border border-emerald-500/20">
                      {strat.segment}
                    </span>
                    {strat.badge && (
                      <span className="text-[10px] text-emerald-400 font-mono font-semibold">{strat.badge}</span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{strat.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-6">{strat.description}</p>
                </div>
                <div>
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-white/5 space-y-1.5 text-xs mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Max Risk / Trade:</span>{" "}
                      <strong className="text-white font-mono">{strat.maxRisk}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Exit Timing:</span>{" "}
                      <strong className="text-white font-mono">{strat.exitTiming}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Backtest Sample:</span>{" "}
                      <strong className="text-slate-300 font-mono">{strat.sample}</strong>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-3 italic">
                    *Backtested simulation. Past results do not guarantee future returns.
                  </p>
                  <button className="w-full py-2.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition-colors">
                    Simulate in Paper Trading
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. RISK CIRCUIT */}
        <section id="risk-circuit" className="py-20 border-t border-white/10 bg-[#0E1526]/50 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2 block font-semibold">
                Built-In Safety Controls
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Institutional Capital Safeguards</h2>
              <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto">
                Built pursuant to SEBI's retail algo safety mandates to prevent runaway orders or cascading losses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <Power className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">Emergency Kill Switch</h3>
                </div>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed mb-3">
                  One-click emergency trigger that immediately cancels all pending broker limit orders and squares off
                  all open market positions across your terminal.
                </p>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Complies with Exchange Algo Deactivation mandate
                </span>
              </div>

              <div className="p-6 rounded-xl border border-white/10 bg-[#0E1526]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">Max Drawdown Breaker</h3>
                </div>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed mb-3">
                  Enforces user-defined daily loss thresholds. If cumulative daily loss hits this mark, order generation
                  freezes completely until the next calendar trading day.
                </p>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Prevents emotional revenge trading
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 8. SEBI COMPLIANCE POLICY BOX */}
        <section id="compliance" className="py-16 border-t border-white/10 bg-[#070B14] px-6">
          <div className="max-w-4xl mx-auto rounded-2xl border border-white/10 bg-[#0E1526] p-8">
            <div className="flex items-center gap-3 mb-4">
              <Scale className="h-6 w-6 text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Regulatory Transparency & SEBI Compliance</h3>
            </div>
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                <strong>1. Technology Provider Status:</strong> SigmaSpire is a pure financial technology software
                provider. We are not a stock broker, portfolio manager (PMS), or SEBI-registered Investment Adviser (IA).
                We do not provide discretionary investment advice or manage client funds.
              </p>
              <p>
                <strong>2. Creator Verification:</strong> Where algorithmic strategies are shared on our marketplace,
                strategy authors must be verified SEBI-registered Research Analysts (RA) pursuant to SEBI (Research
                Analysts) Regulations, 2014, with publicly displayed registration numbers.
              </p>
              <p>
                <strong>3. No Return Guarantees:</strong> In strict compliance with SEBI Circular No.
                SEBI/HO/MIRSD/DOP/P/CIR/2022/117, SigmaSpire does not promise, advertise, or guarantee any past or future
                returns on algorithmic strategies.
              </p>
            </div>
          </div>
        </section>

        {/* 8B. CFO-RECOMMENDED TRANSPARENT PRICING & TRADINGVIEW PARITY GUARANTEE */}
        <section id="pricing" className="py-20 px-6 border-t border-white/10 bg-slate-950/60">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                100% Tick-for-Tick TradingView Indicator Parity Guarantee (Wilder RMA + 09:15 VWAP)
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Flat Monthly Pricing. Zero Profit Sharing.
              </h2>
              <p className="text-sm text-slate-300 max-w-xl mx-auto">
                Keep 100% of your trading profits. Start free in the Paper Sandbox and upgrade only when you connect a live broker.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold uppercase text-cyan-400">
                    Tier 01 // Free Forever
                  </span>
                  <h3 className="text-2xl font-extrabold text-white">Paper Sandbox</h3>
                  <div className="text-3xl font-black text-white font-mono">
                    ₹0 <span className="text-sm font-normal text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 pt-2">
                    <li>• 4-Step Guided Trader Console (/command-center)</li>
                    <li>• White-Box DAG Builder &amp; Numba Backtesting</li>
                    <li>• Unlimited Simulated Paper Execution</li>
                    <li>• Daily Max Loss Cap &amp; Emergency Kill Switch</li>
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full text-center rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-3 text-xs font-bold text-slate-100 transition"
                >
                  Start Free Paper Sandbox →
                </Link>
              </div>

              <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-7 flex flex-col justify-between space-y-6 shadow-xl shadow-emerald-950/30">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-emerald-400">
                      Tier 02 // Recommended
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      0% PROFIT SHARE
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-white">Pro Trader</h3>
                  <div className="text-3xl font-black text-white font-mono">
                    ₹2,499 <span className="text-sm font-normal text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 pt-2">
                    <li>• Live Execution (Zerodha, Dhan, Angel One, Upstox)</li>
                    <li>• Dedicated Static IP Egress &amp; 08:45 AM Readiness</li>
                    <li>• HRP Safe Lot Sizing + 10,000-Path Time Machine Gate</li>
                    <li>• 100% Wilder RMA TradingView Parity Guarantee</li>
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full text-center rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-xs font-extrabold text-slate-950 transition"
                >
                  Start 1-Click Sandbox &amp; Upgrade Anytime →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 9. FINAL CTA */}
        <section className="py-20 px-6 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Experience Systematic Trading Discipline
          </h2>
          <p className="text-sm md:text-base text-slate-300 mb-8 max-w-xl mx-auto leading-relaxed">
            Test strategy blueprints risk-free in simulated paper trading before connecting live capital.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="w-full sm:w-auto rounded-lg bg-emerald-500 px-8 py-3.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/25"
            >
              Open Free Paper Trading Account
            </Link>
            <Link
              href="/marketplace"
              className="w-full sm:w-auto rounded-lg border border-white/15 bg-slate-900 px-8 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-all"
            >
              Browse Strategy Templates
            </Link>
          </div>
        </section>
      </main>

      {/* 10. FOOTER WITH SEBI STATUTORY DISCLAIMERS */}
      <footer id="sebi-disclosure" className="border-t border-white/10 bg-[#050810] px-6 py-12 text-slate-400 text-xs">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10">
            <Link href="/" className="flex items-center">
              <SigmaSpireLogo variant="full" size="sm" glow={false} />
            </Link>

            <div className="flex flex-wrap items-center gap-6 text-slate-300">
              <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
                How It Works
              </a>
              <a href="#strategies" className="hover:text-emerald-400 transition-colors">
                Strategy Blueprints
              </a>
              <a href="#brokers" className="hover:text-emerald-400 transition-colors">
                Supported Brokers
              </a>
              <a href="#compliance" className="hover:text-emerald-400 transition-colors">
                Regulatory Policy
              </a>
              <Link href="/privacy" className="hover:text-emerald-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-emerald-400 transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>

          <div className="space-y-3 text-[11px] text-slate-400 leading-relaxed">
            <p>
              <strong>Mandatory Regulatory Disclaimer:</strong> Securities trading, particularly in derivatives (Futures &
              Options), involves substantial risk of loss and is not suitable for every investor. Please read all
              scheme-related documents carefully before investing. Algorithmic trading software facilitates automated
              order transmission based on pre-defined criteria; it does not eliminate market risk.
            </p>
            <p>
              <strong>SEBI Study on Retail F&O Losses:</strong> According to a SEBI research study published in January
              2023, 89% of individual traders in equity F&O segment incurred net losses during FY 2021-22, with an
              average loss of approximately ₹1.1 lakh per trader. For every 100 traders, only 11 made a net profit after
              factoring in transaction costs.
            </p>
            <p>
              <strong>No Association / No Exchange Endorsement:</strong> Neither NSE, BSE, MCX, nor SEBI endorse, approve,
              or guarantee any automated strategy or software created or executed via this platform. Strategy performance
              shown is based on mathematical backtests and simulated conditions.
            </p>
            <p className="pt-2 border-t border-white/5 text-slate-400">
              © 2026 SigmaSpire Technologies. All rights reserved. Registered address: Mumbai, Maharashtra, India.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
