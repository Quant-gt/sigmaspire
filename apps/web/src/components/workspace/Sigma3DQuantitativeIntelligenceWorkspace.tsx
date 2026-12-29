"use client";
// @ts-nocheck
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SigmaSpireLogo } from '@/components/ui/SigmaSpireLogo';
import {
  Terminal,
  Cpu,
  Activity,
  Shield,
  Sparkles,
  ArrowUpRight,
  Copy,
  Check,
  Command,
  Layers,
  Box,
  Play,
  RefreshCw,
  Lock,
  Key,
  Github,
  ChevronRight,
  Sliders,
  Eye,
  Code2,
  Zap,
  Globe,
  BarChart3,
  LogOut,
  Search,
  CheckCircle2,
  Radio,
  Maximize2,
  Minimize2,
  HelpCircle,
  X,
  BookOpen,
  CreditCard,
  Scale,
  AlertTriangle,
  FileCheck,
  FileText,
  Fingerprint,
  Server,
  Store,
  GitBranch,
  Flame,
  Pause,
  Plus,
  Filter,
  ArrowRight,
  ExternalLink,
  LayoutGrid,
  CheckSquare,
  SlidersHorizontal
} from 'lucide-react';

// ============================================================================
// CUSTOM VOLUMETRIC 3D ICONS (Inspired by 3dicons.co)
// ============================================================================
const Icon3DCube = ({ accent = '#00F0FF', size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-[0_12px_24px_rgba(0,240,255,0.22)] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6 shrink-0">
    <defs>
      <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="100%" stopColor={accent} stopOpacity="0.75" />
      </linearGradient>
      <linearGradient id="cubeLeft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accent} stopOpacity="0.65" />
        <stop offset="100%" stopColor="#090D16" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="cubeRight" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1E293B" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#05070B" stopOpacity="0.98" />
      </linearGradient>
    </defs>
    <polygon points="32,6 56,20 32,34 8,20" fill="url(#cubeTop)" />
    <polygon points="8,20 32,34 32,58 8,44" fill="url(#cubeLeft)" />
    <polygon points="32,34 56,20 56,44 32,58" fill="url(#cubeRight)" />
    <polygon points="32,15 45,22.5 32,30 19,22.5" fill="#FFFFFF" fillOpacity="0.9" />
    <line x1="32" y1="34" x2="32" y2="58" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.2" />
    <polygon points="32,6 56,20 56,44 32,58 8,44 8,20" stroke={accent} strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
  </svg>
);

const Icon3DTorus = ({ accent = '#00F0FF', size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-[0_12px_24px_rgba(255,107,44,0.22)] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12 shrink-0">
    <defs>
      <radialGradient id="torusBody" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="35%" stopColor={accent} />
        <stop offset="80%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#050508" />
      </radialGradient>
      <linearGradient id="orbitRing" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF6B2C" />
        <stop offset="100%" stopColor={accent} />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="32" rx="22" ry="22" stroke="url(#torusBody)" strokeWidth="11" />
    <ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(-28 32 32)" stroke="url(#orbitRing)" strokeWidth="2" strokeDasharray="4 2" />
    <circle cx="24" cy="22" r="2.5" fill="#FFFFFF" fillOpacity="0.9" />
  </svg>
);

const Icon3DOctahedron = ({ accent = '#10B981', size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-[0_12px_24px_rgba(16,185,129,0.25)] transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-1 shrink-0">
    <defs>
      <linearGradient id="octa1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="100%" stopColor={accent} stopOpacity="0.8" />
      </linearGradient>
      <linearGradient id="octa2" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
        <stop offset="100%" stopColor="#090D16" stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <polygon points="32,6 10,32 32,26" fill="url(#octa1)" />
    <polygon points="32,6 54,32 32,26" fill="url(#octa2)" />
    <polygon points="32,58 10,32 32,26" fill="url(#octa2)" opacity="0.85" />
    <polygon points="32,58 54,32 32,26" fill="#0B1320" />
    <polygon points="32,6 54,32 32,58 10,32" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.2" fill="none" />
    <circle cx="32" cy="26" r="2.5" fill="#FFFFFF" />
  </svg>
);

const Icon3DGyro = ({ accent = '#00F0FF', size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="drop-shadow-[0_12px_24px_rgba(0,240,255,0.25)] transition-transform duration-500 group-hover:scale-110 shrink-0">
    <defs>
      <radialGradient id="gyroCore" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="50%" stopColor={accent} />
        <stop offset="100%" stopColor="#06080E" />
      </radialGradient>
    </defs>
    <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(30 32 32)" stroke={accent} strokeWidth="2.2" strokeOpacity="0.85" />
    <ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(-30 32 32)" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.65" />
    <ellipse cx="32" cy="32" rx="22" ry="22" stroke={accent} strokeWidth="1" strokeOpacity="0.3" strokeDasharray="3 3" />
    <circle cx="32" cy="32" r="9" fill="url(#gyroCore)" />
  </svg>
);

// ============================================================================
// UNIVERSAL 3D ENGINE #1: SCROLLTIDE HERO & TOPOLOGY CANVAS
// Supports 6 modes across the 16 pages:
// 0: Ribbed Torus Knot (Landing)
// 1: Quantum Particle Globe (Landing / Citadel)
// 2: Double Helix Tensor (Landing / Blog)
// 3: 3D Depth-of-Market Orderbook Canyon (Live Terminals)
// ============================================================================
// CRISP 2D QUANT CHART ENGINE #1: INSTITUTIONAL TELEMETRY CHARTS
// ============================================================================
const Universal3DCanvas = ({ mode = 0, speedMultiplier = 1, interactiveParam = 2.4 }: { mode?: number; speedMultiplier?: number; interactiveParam?: number }) => {
  void speedMultiplier;
  if (mode === 1) {
    // Systemic Liquidity & Margin Utilization
    const bars = [
      { label: 'SPAN Margin', pct: 42, color: 'bg-emerald-400' },
      { label: 'Exposure Buffer', pct: 28, color: 'bg-cyan-400' },
      { label: 'Intraday MTM VaR', pct: 14, color: 'bg-amber-400' },
      { label: 'Unencumbered Cash', pct: 86, color: 'bg-emerald-500' },
    ];
    return (
      <div className="w-full h-full flex flex-col justify-center p-6 bg-[#07090F] font-mono text-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">SYSTEMIC LIQUIDITY & MARGIN HEADROOM</span>
          <span className="text-emerald-400 font-bold">HEALTHY // 86% FREE</span>
        </div>
        <div className="space-y-3">
          {bars.map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">{b.label}</span>
                <span className="text-slate-200 font-semibold">{b.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 2) {
    // Factor Alpha Attribution
    const factors = [
      { name: 'VWAP Momentum', val: '+₹1.84L', w: '78%', pos: true },
      { name: 'IV Skew Carry', val: '+₹1.12L', w: '56%', pos: true },
      { name: 'Gamma Scalp', val: '+₹0.64L', w: '34%', pos: true },
      { name: 'Tail Hedge Cost', val: '-₹0.22L', w: '16%', pos: false },
    ];
    return (
      <div className="w-full h-full flex flex-col justify-center p-6 bg-[#07090F] font-mono text-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">FACTOR ATTRIBUTION (30D)</span>
          <span className="text-emerald-400 font-bold">NET +₹3.38L</span>
        </div>
        <div className="space-y-2.5">
          {factors.map((f) => (
            <div key={f.name} className="flex items-center gap-3">
              <span className="w-28 text-[11px] text-slate-400 truncate">{f.name}</span>
              <div className="flex-1 h-2.5 rounded bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded ${f.pos ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  style={{ width: f.w }}
                />
              </div>
              <span className={`w-16 text-right text-[11px] font-bold ${f.pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                {f.val}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 3) {
    // Execution Latency Histogram
    const buckets = [
      { label: '<0.5ms', h: 85 },
      { label: '0.8ms', h: 94 },
      { label: '1.2ms', h: 62 },
      { label: '1.8ms', h: 28 },
      { label: '2.5ms+', h: 10 },
    ];
    return (
      <div className="w-full h-full flex flex-col justify-between p-6 bg-[#07090F] font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">ORDER ROUTER LATENCY</span>
          <span className="text-cyan-400 font-bold">p99: 1.42 ms</span>
        </div>
        <div className="flex items-end justify-between gap-3 h-36 pt-4">
          {buckets.map((b) => (
            <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="w-full rounded-t bg-cyan-400/80 border-t-2 border-cyan-300" style={{ height: `${b.h}%` }} />
              <span className="text-[10px] text-slate-400">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 4) {
    // Deployment Container Allocation
    const pods = [
      { id: 'NIFTY-VWAP-01', alloc: '₹4.5L', sharpe: '2.41', status: 'ACTIVE' },
      { id: 'BNF-STRANGLE-04', alloc: '₹6.0L', sharpe: '1.98', status: 'ACTIVE' },
      { id: 'FINNIFTY-CPR-02', alloc: '₹2.5L', sharpe: '1.74', status: 'HEDGED' },
    ];
    return (
      <div className="w-full h-full flex flex-col justify-center p-5 bg-[#07090F] font-mono text-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">CONTAINER CAPITAL ALLOCATION</span>
          <span className="text-emerald-400 font-bold">3 PODS ONLINE</span>
        </div>
        {pods.map((pod) => (
          <div key={pod.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
            <div>
              <div className="text-slate-100 font-bold text-[11px]">{pod.id}</div>
              <div className="text-[10px] text-slate-400">Capital: {pod.alloc} · Sharpe {pod.sharpe}</div>
            </div>
            <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              {pod.status}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 5) {
    // Fat-Tail VaR Curve driven by interactiveParam (sigma)
    const sigma = Math.max(1, Math.min(4, interactiveParam || 2.4));
    const cutoffX = Math.round(180 - sigma * 28);
    return (
      <div className="w-full h-full flex flex-col justify-between p-5 bg-[#07090F] font-mono text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">FAT-TAIL VaR DISTRIBUTION</span>
          <span className="text-amber-400 font-bold">CUTOFF: -{sigma.toFixed(1)}σ</span>
        </div>
        <svg viewBox="0 0 360 140" className="w-full h-40">
          <line x1="20" y1="120" x2="340" y2="120" stroke="#334155" strokeWidth="1" />
          <path
            d="M 20 120 Q 90 118, 130 65 T 180 20 T 230 65 Q 270 118, 340 120 Z"
            fill="rgba(16, 185, 129, 0.15)"
            stroke="#10b981"
            strokeWidth="2"
          />
          <line x1={cutoffX} y1="18" x2={cutoffX} y2="122" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" />
          <text x={cutoffX + 6} y="30" fill="#fbbf24" fontSize="10">VaR Gate</text>
        </svg>
      </div>
    );
  }

  // Default mode 0: Cumulative Equity & Benchmark 2D Chart
  return (
    <div className="w-full h-full flex flex-col justify-between p-6 bg-[#07090F] font-mono text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div>
          <div className="text-slate-200 font-bold">CUMULATIVE STRATEGY ALPHA vs NIFTY 50</div>
          <div className="text-[10px] text-slate-400">Net of brokerage, STT &amp; slippage (2024–2026)</div>
        </div>
        <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
          SHARPE 2.34
        </span>
      </div>
      <svg viewBox="0 0 420 170" className="w-full h-44 my-2" role="img" aria-label="Cumulative strategy equity curve">
        <defs>
          <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[35, 75, 115, 150].map((y) => (
          <line key={y} x1="16" y1={y} x2="404" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        {/* Benchmark flat-ish line */}
        <path
          d="M 16 142 L 80 135 L 145 128 L 210 132 L 275 118 L 340 110 L 404 102"
          fill="none"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {/* Strategy Equity Curve */}
        <path
          d="M 16 142 L 70 126 L 125 112 L 180 118 L 235 86 L 290 68 L 345 48 L 404 26 L 404 150 L 16 150 Z"
          fill="url(#eqFill)"
        />
        <path
          d="M 16 142 L 70 126 L 125 112 L 180 118 L 235 86 L 290 68 L 345 48 L 404 26"
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="404" cy="26" r="4" fill="#34d399" />
      </svg>
      <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
        <span>Max Drawdown: <strong className="text-slate-200">-4.2%</strong></span>
        <span>Win Rate: <strong className="text-emerald-400">63.8%</strong></span>
        <span>Sortino: <strong className="text-cyan-400">3.12</strong></span>
      </div>
    </div>
  );
};

// ============================================================================
// CRISP 2D SECURITY ENGINE #2: CRYPTOGRAPHIC ATTESTATION TELEMETRY
// ============================================================================
const AuthCryptoLatticeCanvas = ({ entropyLevel = 1, isVerifying = false }: { entropyLevel?: number; isVerifying?: boolean }) => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-5 bg-[#07090F] font-mono text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="text-slate-300 font-semibold">ZERO-TRUST SESSION ATTESTATION</span>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isVerifying ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/15 text-cyan-300'}`}>
          {isVerifying ? 'VERIFIED' : 'READY'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 my-3">
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] text-slate-400">TOTP PROTOCOL</div>
          <div className="text-slate-100 font-bold mt-0.5">RFC-6238</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] text-slate-400">ENTROPY</div>
          <div className="text-cyan-400 font-bold mt-0.5">{Math.round(entropyLevel * 128)}-BIT</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] text-slate-400">TRANSPORT</div>
          <div className="text-emerald-400 font-bold mt-0.5">TLS 1.3 + HSTS</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] text-slate-400">KEY VAULT</div>
          <div className="text-slate-100 font-bold mt-0.5">SERVER-ONLY</div>
        </div>
      </div>
      <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2">
        Broker tokens remain encrypted server-side; zero credentials reach client memory.
      </div>
    </div>
  );
};

// ============================================================================
// CRISP 2D QUANT ENGINE #3: VOLATILITY SMILE, PAYOFF & GREEKS TERMINAL
// ============================================================================
const WorkspaceSpatialCanvas = ({
  renderMode = 'iv-skew',
  sigmaThreshold = 2.4,
  lookback = 48,
  tensorDepth = 18,
  isSimulating = false
}: {
  renderMode?: string;
  sigmaThreshold?: number;
  lookback?: number;
  tensorDepth?: number;
  isSimulating?: boolean;
}) => {
  const ivShift = ((sigmaThreshold - 2.4) * 3).toFixed(1);
  const atmIv = (13.8 + (tensorDepth - 18) * 0.15).toFixed(1);

  if (renderMode === 'payoff') {
    return (
      <div className="w-full h-full flex flex-col justify-between p-6 bg-[#070709] font-mono text-xs">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>IRON CONDOR / STRANGLE PAYOFF AT EXPIRY</span>
          <span className="text-emerald-400 font-bold">MAX PROFIT: +₹18,450</span>
        </div>
        <svg viewBox="0 0 460 190" className="w-full h-56" role="img" aria-label="2D Options Payoff Diagram">
          <line x1="20" y1="100" x2="440" y2="100" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
          <path
            d="M 30 155 L 130 155 L 175 45 L 285 45 L 330 155 L 430 155"
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="153" cy="100" r="4" fill="#00F0FF" />
          <circle cx="307" cy="100" r="4" fill="#00F0FF" />
          <text x="132" y="118" fill="#94a3b8" fontSize="10">BE1: 24,250</text>
          <text x="285" y="118" fill="#94a3b8" fontSize="10">BE2: 24,750</text>
        </svg>
        <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
          <span>Breakevens: <strong className="text-cyan-400">24,250 / 24,750</strong></span>
          <span>Risk Gate: <strong className="text-emerald-400">2.0% Max Cap</strong></span>
        </div>
      </div>
    );
  }

  if (renderMode === 'greeks') {
    const greeks = [
      { name: 'Net Delta (Δ)', val: '+0.08', pct: 24, color: 'bg-cyan-400' },
      { name: 'Net Gamma (Γ)', val: '-0.014', pct: 32, color: 'bg-amber-400' },
      { name: 'Daily Theta (Θ)', val: '+₹2,410', pct: 76, color: 'bg-emerald-400' },
      { name: 'Vega Exposure (ν)', val: '-₹680', pct: 41, color: 'bg-rose-400' },
    ];
    return (
      <div className="w-full h-full flex flex-col justify-center p-6 bg-[#070709] font-mono text-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-slate-300 font-semibold">LIVE PORTFOLIO GREEKS SENSITIVITY</span>
          <span className="text-cyan-400 font-bold">DELTA-NEUTRAL</span>
        </div>
        {greeks.map((g) => (
          <div key={g.name} className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">{g.name}</span>
              <span className="text-slate-100 font-bold">{g.val}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full ${g.color}`} style={{ width: `${g.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: 2D IV Skew Smile
  return (
    <div className="w-full h-full flex flex-col justify-between p-6 bg-[#070709] font-mono text-xs">
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>NIFTY IMPLIED VOLATILITY SKEW (LOOKBACK {lookback}D)</span>
        <span className={isSimulating ? 'text-emerald-400 font-bold' : 'text-cyan-400 font-bold'}>
          ATM IV: {atmIv}% ({Number(ivShift) >= 0 ? `+${ivShift}` : ivShift}σ)
        </span>
      </div>
      <svg viewBox="0 0 460 190" className="w-full h-56" role="img" aria-label="2D Implied Volatility Skew Curve">
        {[40, 80, 120, 160].map((y) => (
          <line key={y} x1="24" y1={y} x2="436" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        {/* Put skew higher than call wing */}
        <path
          d="M 28 45 Q 140 120, 230 138 T 432 82"
          fill="none"
          stroke="#00F0FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 28 65 Q 140 132, 230 148 T 432 98"
          fill="none"
          stroke="#10b981"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx="230" cy="138" r="5" fill="#00F0FF" />
        <text x="28" y="176" fill="#64748b" fontSize="10">-10% OTM Put</text>
        <text x="212" y="176" fill="#e2e8f0" fontSize="10">ATM</text>
        <text x="372" y="176" fill="#64748b" fontSize="10">+10% OTM Call</text>
      </svg>
      <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
        <span>Cyan: <strong className="text-cyan-400">Front Weekly IV</strong></span>
        <span>Green: <strong className="text-emerald-400">Monthly Term Baseline</strong></span>
      </div>
    </div>
  );
};

// ============================================================================
// FLAT INSTITUTIONAL CARD WRAPPER (NO 3D TILT)
// ============================================================================
const Tilt3DCard = ({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) => {
  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl bg-[#0F1015]/95 border border-white/[0.08] hover:border-cyan-500/40 transition-colors overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};

// ============================================================================
// COMPLETE CATALOG OF ALL 16 ROUTES & PAGES
// ============================================================================
const ALL_ROUTES = [
  // Group 1: Core Repo Routes (The 6 Routes specified by user)
  { id: '/', path: '/', label: '/ (Root Redirect)', group: 'Repo Workspace', badge: '307 -> /deployments', desc: 'Deterministic root session router with automatic handoff to /deployments' },
  { id: '/deployments', path: '/deployments', label: '/deployments', group: 'Repo Workspace', badge: 'LIVE FLEET', desc: '3D Orbital Container Fleet, NSE/BSE Algo IDs, OTR gauges & Kill-Switch' },
  { id: '/marketplace', path: '/marketplace', label: '/marketplace', group: 'Repo Workspace', badge: 'ALPHA STORE', desc: 'Verified quantitative strategy exchange with one-click Studio clone' },
  { id: '/studio', path: '/studio/strat-sigma-01', label: '/studio/[strategyId]', group: 'Repo Workspace', badge: '3D QUANT IDE', desc: '3-pane Python/Rust code editor + 3D Volatility Surface & Monte Carlo engine' },
  { id: '/staff-gate', path: '/staff-gate', label: '/staff-gate', group: 'Repo Workspace', badge: 'LVL-4 AIRLOCK', desc: 'Hardware YubiKey + Zero-Knowledge operator clearance gate for Citadel' },
  { id: '/citadel', path: '/citadel', label: '/citadel', group: 'Repo Workspace', badge: 'RISK CORE', desc: 'Global treasury, multi-broker margin matrix & master emergency circuit breaker' },

  // Group 2: Authentication
  { id: '/auth', path: '/auth', label: '/auth (Sign In & Up)', group: 'Auth Portal', badge: 'ZK AUTH', desc: 'Split-screen Sign In, Sign Up, Broker API Key & 4D Tesseract verifier' },

  // Group 3: Public & Marketing Pages
  { id: '/landing', path: '/landing', label: '/landing (3D Home)', group: 'Public & Product', badge: '7 TOOLS UI', desc: 'Scrolltide 3D Torus Hero, Navbar.gallery pill, 3dicons Bento & Footer.design' },
  { id: '/blog', path: '/blog', label: '/blog (Articles)', group: 'Public & Product', badge: 'RESEARCH', desc: 'Quantitative engineering papers, microstructure research & interactive reader' },
  { id: '/pricing', path: '/pricing', label: '/pricing (Plans)', group: 'Public & Product', badge: 'INR / USD', desc: 'Sandbox, Alpha Architect & Citadel tiers + interactive compute calculator' },
  { id: '/live-terminals', path: '/live-terminals', label: '/live-terminals', group: 'Public & Product', badge: '3D DOM STREAM', desc: 'Real-time 3D Depth-of-Market canyon, NIFTY/BANKNIFTY tape & latency map' },

  // Group 4: Legal, Risk & SEBI Compliance Suite
  { id: '/legal', path: '/legal', label: '/legal (Hub)', group: 'Legal & SEBI', badge: 'COMPLIANCE', desc: 'Unified regulatory command center & cryptographic audit document index' },
  { id: '/risk-disclosure', path: '/risk-disclosure', label: '/risk-disclosure', group: 'Legal & SEBI', badge: '3D VaR CURVE', desc: 'Derivatives tail-risk disclosure with interactive 3D Value-at-Risk surface' },
  { id: '/sebi-regulations', path: '/sebi-regulations', label: '/sebi-regulations', group: 'Legal & SEBI', badge: 'SEBI / NSE', desc: 'Mandatory Algo ID tagging, Static IP whitelisting, OTR & RIA/RA demarcation' },
  { id: '/terms-of-service', path: '/terms-of-service', label: '/terms-of-service', group: 'Legal & SEBI', badge: 'TERMS', desc: 'Non-custodial software license, IP ownership of /studio code & SLA terms' },
  { id: '/privacy-policy', path: '/privacy-policy', label: '/privacy-policy', group: 'Legal & SEBI', badge: 'DPDP / ZK', desc: 'AES-256-GCM broker key vault, zero strategy weight retention & DPDP Act' }
];

// ============================================================================
// MOCK DATA FOR DEPLOYMENTS, MARKETPLACE, STUDIO & BLOG
// ============================================================================
const INITIAL_DEPLOYMENTS = [
  {
    id: 'dep-01',
    strategyId: 'strat-sigma-01',
    name: 'Gamma Scalper v4.2 (NIFTY)',
    venue: 'NSE-FO-COLO',
    algoId: 'NSE-ALGO-99412',
    status: 'RUNNING',
    capital: '₹4.50 Cr',
    pnl: '+₹3,84,210',
    pnlPct: '+1.84%',
    sharpe: '3.42',
    otr: '4.2 : 1',
    latency: '380 μs'
  },
  {
    id: 'dep-02',
    strategyId: 'strat-sigma-02',
    name: 'StatArb Pair Matrix (BANKNIFTY)',
    venue: 'NSE-FO-COLO',
    algoId: 'NSE-ALGO-99418',
    status: 'RUNNING',
    capital: '₹6.20 Cr',
    pnl: '+₹5,19,840',
    pnlPct: '+2.31%',
    sharpe: '3.89',
    otr: '3.1 : 1',
    latency: '410 μs'
  },
  {
    id: 'dep-03',
    strategyId: 'strat-sigma-03',
    name: 'Vega Neutral Dispersion Pod',
    venue: 'GIFT-NIFTY-SGX',
    algoId: 'GIFT-ALGO-44201',
    status: 'PAUSED',
    capital: '₹2.80 Cr',
    pnl: '+₹92,110',
    pnlPct: '+0.64%',
    sharpe: '2.95',
    otr: '1.8 : 1',
    latency: '520 μs'
  },
  {
    id: 'dep-04',
    strategyId: 'strat-sigma-04',
    name: 'L3 Liquidity Sweep (FINNIFTY)',
    venue: 'BSE-DERIV-LIVE',
    algoId: 'BSE-ALGO-77104',
    status: 'RUNNING',
    capital: '₹3.10 Cr',
    pnl: '+₹2,41,900',
    pnlPct: '+1.49%',
    sharpe: '3.61',
    otr: '5.4 : 1',
    latency: '355 μs'
  }
];

const MARKETPLACE_STRATEGIES = [
  {
    id: 'strat-sigma-01',
    title: 'Gamma Scalper v4.2 — Intraday Index Options',
    author: 'Quant-gt Core Desk',
    category: 'Index Options',
    sharpe: '3.42',
    maxDd: '-2.8%',
    cagr: '46.4%',
    fee: '₹9,999/mo',
    sebiTag: 'SEBI Whitebox Verified',
    desc: 'Dynamically delta-hedges short straddles on NIFTY/BANKNIFTY using 3D implied volatility surface skew signals.'
  },
  {
    id: 'strat-sigma-02',
    title: 'Cointegrated StatArb Tensor (NIFTY 50)',
    author: 'Sigma Alpha Labs',
    category: 'Stat-Arb Equities',
    sharpe: '3.89',
    maxDd: '-1.9%',
    cagr: '38.2%',
    fee: '₹14,500/mo',
    sebiTag: 'SEBI Whitebox Verified',
    desc: 'Ornstein-Uhlenbeck mean-reversion across 24 cointegrated equity futures clusters with sub-millisecond execution.'
  },
  {
    id: 'strat-sigma-03',
    title: 'Vega-Neutral Volatility Dispersion Engine',
    author: 'Citadel Quant Contributor',
    category: 'Volatility Dispersion',
    sharpe: '2.95',
    maxDd: '-3.4%',
    cagr: '51.0%',
    fee: '₹18,000/mo',
    sebiTag: 'Institutional Tier',
    desc: 'Trades index implied correlation against single-stock constituent volatility across monthly expiry cycles.'
  },
  {
    id: 'strat-sigma-04',
    title: 'Orderbook Imbalance L3 Micro-Momentum',
    author: 'Quant-gt HFT Research',
    category: 'Intraday Momentum',
    sharpe: '3.61',
    maxDd: '-2.1%',
    cagr: '62.8%',
    fee: '₹12,000/mo',
    sebiTag: 'SEBI Whitebox Verified',
    desc: 'Captures top-5 tick queue depletion imbalances with strict Order-to-Trade Ratio (OTR < 8:1) throttling.'
  }
];

const BLOG_ARTICLES = [
  {
    id: 'blog-1',
    tag: 'SEBI Algo Compliance',
    date: 'Nov 2026',
    readTime: '7 min read',
    title: 'Architecting Deterministic Algo IDs & Static IP Gateways for SEBI 2026 Compliance',
    excerpt: 'How Quant-gt/Sigma enforces exchange-level Unique Algo ID tagging, TOTP session handshakes, and sub-10:1 Order-to-Trade ratios out of the box.',
    formula: 'OTR = (N_new + N_mod + N_cancel) / N_trades ≤ 10.0',
    content: `Under the SEBI Algorithmic Trading framework for NSE & BSE, every automated order leaving a retail or institutional deployment must carry a deterministic Exchange Algo ID and originate from a whitelisted Static IP.

In Sigma v4.2, our /deployments runtime automatically wraps every strategy container in a cryptographic compliance proxy. Before an order packet reaches the broker FIX or REST gateway, Sigma verifies:
1. Static IP Tunnel integrity (Mumbai BKC & GIFT City dedicated egress nodes).
2. Real-time Order-to-Trade Ratio (OTR) sliding-window counter.
3. Max single-order fat-finger notional limits.`
  },
  {
    id: 'blog-2',
    tag: 'Tensor Execution',
    date: 'Oct 2026',
    readTime: '11 min read',
    title: '3D Volatility Surface Calibration in Rust: Sub-400μs SVI Parameterization',
    excerpt: 'Replacing legacy cubic splines with arbitrage-free Stochastic Volatility Inspired (SVI) 3D meshes inside /studio/[strategyId].',
    formula: 'w(k) = a + b * (ρ*(k - m) + sqrt((k - m)² + σ²))',
    content: `Traditional 2D implied volatility smiles fail to capture cross-strike calendar arbitrage during high-velocity expiry sessions. Inside /studio/[strategyId], Sigma compiles SVI surface tensors in Rust via WebAssembly and native SIMD instructions, recalculating the entire 24x24 strike-expiry grid in 380 microseconds.`
  },
  {
    id: 'blog-3',
    tag: 'Microstructure',
    date: 'Oct 2026',
    readTime: '9 min read',
    title: 'Inside /citadel: Designing a Two-Key Cryptographic Global Kill-Switch',
    excerpt: 'Why institutional risk desks require hardware-gated YubiKey challenges (/staff-gate) and independent drop-copy margin reconciliation.',
    formula: 'VaR_99.9 = μ - 3.09 * σ_portfolio * sqrt(Δt)',
    content: `When managing multi-crore derivative books across multiple broker APIs, a software bug or exchange feed stall requires immediate deterministic halting. Our /staff-gate and /citadel architecture isolates the risk kill-switch onto an out-of-band control plane.`
  }
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Active Route State (Defaults to '/blueprint' or '/landing' with instant access to all 16)
  const [currentRoute, setCurrentRoute] = useState('/landing');
  const [selectedStrategyId, setSelectedStrategyId] = useState('strat-sigma-01');
  const [showBlueprintDrawer, setShowBlueprintDrawer] = useState(false);

  // Shared Navigation Helper
  const navigateTo = (routeId: string, customStrategyId: string | null = null) => {
    if (customStrategyId) setSelectedStrategyId(customStrategyId);
    setCurrentRoute(routeId);
    setShowBlueprintDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Landing Page State
  const [heroShape, setHeroShape] = useState(0);
  const [copiedClone, setCopiedClone] = useState(false);

  // Auth State
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup' | 'broker'
  const [email, setEmail] = useState('quant@sigma-engine.io');
  const [password, setPassword] = useState('••••••••••••••••');
  const [staticIp, setStaticIp] = useState('103.21.244.88 (Mumbai-BKC-01)');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Deployments (/deployments) State
  const [deployments, setDeployments] = useState(INITIAL_DEPLOYMENTS);
  const [autoRedirectEnabled, setAutoRedirectEnabled] = useState(false);

  // Marketplace (/marketplace) State
  const [marketFilter, setMarketFilter] = useState('All');

  // Studio (/studio/[strategyId]) State
  const [renderMode, setRenderMode] = useState('iv-skew');
  const [sigmaThreshold, setSigmaThreshold] = useState(2.4);
  const [lookback, setLookback] = useState(48);
  const [tensorDepth, setTensorDepth] = useState(18);
  const [isSimulating, setIsSimulating] = useState(false);
  const [studioSharpe, setStudioSharpe] = useState(3.84);

  // Staff Gate (/staff-gate) & Citadel (/citadel) State
  const [staffVerified, setStaffVerified] = useState(false);
  const [yubiKeyToken, setYubiKeyToken] = useState('ccccvdbjklrtingfejknbvcx');
  const [killSwitchArmed, setKillSwitchArmed] = useState(false);
  const [killSwitchTriggered, setKillSwitchTriggered] = useState(false);

  // Blog (/blog) State
  const [selectedBlog, setSelectedBlog] = useState<any>(null);
  const [blogFilter, setBlogFilter] = useState('All');

  // Pricing (/pricing) State
  const [billingAnnual, setBillingAnnual] = useState(true);
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'
  const [calcNodes, setCalcNodes] = useState(6);

  // Risk Disclosure (/risk-disclosure) State
  const [tailSigma, setTailSigma] = useState(2.6);

  // Command Palette & DESIGN.md Modal
  const [cmdOpen, setCmdOpen] = useState(false);
  const [designMdOpen, setDesignMdOpen] = useState(false);

  // Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setDesignMdOpen(false);
        setSelectedBlog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Optional auto-redirect simulation when visiting '/'
  useEffect(() => {
    if (currentRoute === '/' && autoRedirectEnabled) {
      const timer = setTimeout(() => {
        setCurrentRoute('/deployments');
      }, 1400);
      return () => clearTimeout(timer);
    }
  }, [currentRoute, autoRedirectEnabled]);

  const liveEntropyHash = useMemo(() => {
    const seed = `${email}:${password}:${authMode}:${staticIp}`;
    let hash = 0x811c9dc5;
    const hexChars = [];
    for (let i = 0; i < 28; i++) {
      const ch = seed.charCodeAt(i % seed.length) || 42;
      hash ^= ch + i * 17;
      hash = Math.imul(hash, 0x01000193);
      hexChars.push(((hash >>> 0) & 0xff).toString(16).padStart(2, '0'));
    }
    return `0x${hexChars.join('').slice(0, 32)}…`;
  }, [email, password, authMode, staticIp]);

  const toggleDeploymentStatus = (id: string) => {
    setDeployments((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'RUNNING' ? 'PAUSED' : 'RUNNING' } : d
      )
    );
  };

  const deployFromMarketplace = (strat: any) => {
    const newDep = {
      id: `dep-0${deployments.length + 1}`,
      strategyId: strat.id,
      name: strat.title.split('—')[0].trim(),
      venue: 'NSE-FO-COLO',
      algoId: `NSE-ALGO-${Math.floor(90000 + Math.random() * 9000)}`,
      status: 'RUNNING',
      capital: '₹2.50 Cr',
      pnl: '+₹18,400',
      pnlPct: '+0.12%',
      sharpe: strat.sharpe,
      otr: '2.4 : 1',
      latency: '390 μs'
    };
    setDeployments((prev) => [newDep, ...prev]);
    navigateTo('/deployments');
  };

  // Shared Floating Public Navbar (Navbar.gallery style)
  const renderFloatingNavbar = () => (
    <header className="sticky top-24 z-30 mx-auto max-w-6xl px-4 pt-4">
      <nav className="rounded-full bg-[#0F1015]/80 backdrop-blur-2xl border border-white/[0.09] px-4 py-2.5 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <button onClick={() => navigateTo('/landing')} className="flex items-center gap-2.5 text-left"><SigmaSpireLogo variant="full" size="sm" glow={true} /><div className="hidden">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00F0FF] via-[#0F172A] to-[#FF6B2C] p-[1px]">
            <div className="w-full h-full rounded-full bg-[#070709] flex items-center justify-center font-mono font-bold text-sm text-[#FAFAFC]">
              Σ
            </div>
          </div>
          <div>
            <span className="font-semibold tracking-tight text-sm text-[#FAFAFC] block leading-none">SIGMASPIRE</span>
            <span className="text-[9px] font-mono text-[#00F0FF]">QUANTITATIVE INTELLIGENCE</span></div>
          </div>
        </button>

        <div className="hidden lg:flex items-center gap-5 text-xs text-[#8E929F]">
          <button onClick={() => navigateTo('/landing')} className={currentRoute === '/landing' ? 'text-[#FAFAFC] font-medium' : 'hover:text-white'}>3D Home</button>
          <button onClick={() => navigateTo('/deployments')} className={currentRoute === '/deployments' ? 'text-[#00F0FF] font-medium' : 'hover:text-white'}>/deployments</button>
          <button onClick={() => navigateTo('/marketplace')} className={currentRoute === '/marketplace' ? 'text-[#00F0FF] font-medium' : 'hover:text-white'}>/marketplace</button>
          <button onClick={() => navigateTo('/studio')} className={currentRoute === '/studio' ? 'text-[#00F0FF] font-medium' : 'hover:text-white'}>/studio</button>
          <button onClick={() => navigateTo('/live-terminals')} className={currentRoute === '/live-terminals' ? 'text-[#FAFAFC] font-medium' : 'hover:text-white'}>Live Terminals</button>
          <button onClick={() => navigateTo('/pricing')} className={currentRoute === '/pricing' ? 'text-[#FAFAFC] font-medium' : 'hover:text-white'}>Pricing</button>
          <button onClick={() => navigateTo('/blog')} className={currentRoute === '/blog' ? 'text-[#FAFAFC] font-medium' : 'hover:text-white'}>Blog</button>
          <button onClick={() => navigateTo('/sebi-regulations')} className={currentRoute === '/sebi-regulations' ? 'text-[#10B981] font-medium' : 'hover:text-white'}>SEBI & Legal</button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('/auth')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#8E929F] hover:text-[#FAFAFC] transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigateTo('/deployments')}
            className="px-4 py-1.5 rounded-full text-xs font-medium bg-[#FAFAFC] text-[#070709] hover:bg-[#00F0FF] transition-all flex items-center gap-1.5"
          >
            <span>Workspace</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>
    </header>
  );

  // Shared Monumental Architectural Footer (Footer.design style) with links to all 16 routes
  const renderMonumentalFooter = () => (
    <footer className="relative border-t border-white/[0.08] bg-[#050507] pt-16 pb-8 overflow-hidden mt-20">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 pb-14 border-b border-white/[0.07]">
          <div className="col-span-2 md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#00F0FF] text-[#070709] font-mono font-bold text-xs flex items-center justify-center">
                Σ
              </div>
              <span className="font-semibold tracking-tight text-[#FAFAFC]">SIGMA // QUANT-GT</span>
            </div>
            <p className="text-xs text-[#8E929F] max-w-xs leading-relaxed">
              Deterministic 3D quantitative infrastructure, SEBI-compliant execution containers, and multi-venue volatility surfaces.
            </p>
            <div className="text-[11px] font-mono text-[#10B981] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              ALL 16 ROUTES & NODES VERIFIED
            </div>
          </div>

          <div className="col-span-1 md:col-span-3 space-y-2.5 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#00F0FF]">Repo Workspace Routes</div>
            <ul className="space-y-1.5 text-[#8E929F] font-mono text-[11px]">
              <li><button onClick={() => navigateTo('/')} className="hover:text-white">/ (Root Redirector)</button></li>
              <li><button onClick={() => navigateTo('/deployments')} className="hover:text-white">/deployments</button></li>
              <li><button onClick={() => navigateTo('/marketplace')} className="hover:text-white">/marketplace</button></li>
              <li><button onClick={() => navigateTo('/studio')} className="hover:text-white">/studio/[strategyId]</button></li>
              <li><button onClick={() => navigateTo('/staff-gate')} className="hover:text-white">/staff-gate</button></li>
              <li><button onClick={() => navigateTo('/citadel')} className="hover:text-white">/citadel</button></li>
            </ul>
          </div>

          <div className="col-span-1 md:col-span-2 space-y-2.5 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#FAFAFC]">Public & Product</div>
            <ul className="space-y-1.5 text-[#8E929F] text-xs">
              <li><button onClick={() => navigateTo('/landing')} className="hover:text-white">3D Landing Page</button></li>
              <li><button onClick={() => navigateTo('/blog')} className="hover:text-white">Blog Articles</button></li>
              <li><button onClick={() => navigateTo('/pricing')} className="hover:text-white">Pricing Plans</button></li>
              <li><button onClick={() => navigateTo('/live-terminals')} className="hover:text-white">Live Terminals</button></li>
              <li><button onClick={() => navigateTo('/auth')} className="hover:text-white">Sign In / Sign Up</button></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-3 space-y-2.5 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#FF6B2C]">Legal & SEBI Compliance</div>
            <ul className="space-y-1.5 text-[#8E929F] text-xs">
              <li><button onClick={() => navigateTo('/legal')} className="hover:text-white">Legal Command Hub</button></li>
              <li><button onClick={() => navigateTo('/risk-disclosure')} className="hover:text-white">Risk Disclosure (3D VaR)</button></li>
              <li><button onClick={() => navigateTo('/sebi-regulations')} className="hover:text-white">SEBI Algo Regulations</button></li>
              <li><button onClick={() => navigateTo('/terms-of-service')} className="hover:text-white">Terms of Service</button></li>
              <li><button onClick={() => navigateTo('/privacy-policy')} className="hover:text-white">Privacy Policy (DPDP)</button></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 select-none pointer-events-none overflow-hidden">
          <div className="text-[17vw] leading-[0.82] font-bold tracking-[-0.06em] text-center bg-gradient-to-b from-white/[0.11] to-white/[0.01] bg-clip-text text-transparent">
            SIGMA
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#8E929F] gap-2">
          <span>© 2026 QUANT-GT / SIGMA ENGINE • ALL 16 PAGES ARCHITECTED</span>
          <span>SEBI NON-CUSTODIAL TECHNICAL INFRASTRUCTURE</span>
        </div>
      </div>
    </footer>
  );

  // Shared Workspace Top Sub-Navigation Bar for the 6 Repo Routes
  const renderWorkspaceHeader = () => (
    <div className="bg-[#0B0C10] border-b border-white/[0.08] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: '/', label: '/ (Redirect)', icon: ArrowRight },
          { id: '/deployments', label: '/deployments', icon: Server },
          { id: '/marketplace', label: '/marketplace', icon: Store },
          { id: '/studio', label: `/studio/${selectedStrategyId}`, icon: Cpu },
          { id: '/staff-gate', label: '/staff-gate', icon: Fingerprint },
          { id: '/citadel', label: '/citadel', icon: Shield }
        ].map((r) => {
          const Icon = r.icon;
          const active = currentRoute === r.id;
          return (
            <button
              key={r.id}
              onClick={() => navigateTo(r.id)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35 shadow-sm'
                  : 'bg-[#0F1015] text-[#8E929F] hover:text-white border border-white/[0.06]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2.5 font-mono text-[11px]">
        <span className="px-2.5 py-1 rounded-lg bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25">
          SEBI STATIC IP: WHITELISTED
        </span>
        <button
          onClick={() => navigateTo('/landing')}
          className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[#8E929F] hover:text-white"
        >
          Public Site ↗
        </button>
      </div>
    </div>
  );

  // Shared Legal Suite Sub-Navigation Bar
  const renderLegalSubNav = () => (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <div className="p-2 rounded-2xl bg-[#0F1015] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: '/legal', label: '01 // Legal Hub', icon: Scale },
            { id: '/risk-disclosure', label: '02 // Risk Disclosure (3D VaR)', icon: AlertTriangle },
            { id: '/sebi-regulations', label: '03 // SEBI Regulations', icon: FileCheck },
            { id: '/terms-of-service', label: '04 // Terms of Service', icon: FileText },
            { id: '/privacy-policy', label: '05 // Privacy Policy', icon: Lock }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = currentRoute === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigateTo(tab.id)}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-[#00F0FF] text-[#070709] font-semibold shadow-[0_0_20px_rgba(0,240,255,0.3)]'
                    : 'text-[#8E929F] hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <span className="px-3 py-1 rounded-lg bg-white/[0.04] font-mono text-[10px] text-[#8E929F] hidden xl:inline">
          DOC HASH: 0x9F84...E21C
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070709] text-[#FAFAFC] font-sans selection:bg-[#00F0FF]/20 selection:text-[#00F0FF] overflow-x-hidden">
      {/* =====================================================================
          PERSISTENT UNIVERSAL 16-PAGE ROUTE MATRIX BAR (TOP DOCK)
         ===================================================================== */}
      <div className="sticky top-0 z-50 bg-[#070709]/95 backdrop-blur-xl border-b border-white/[0.09]">
        {/* Row 1: Brand + Active Route URL Indicator + Blueprint Matrix Toggle */}
        <div className="h-11 px-4 lg:px-8 flex items-center justify-between text-[11px] font-mono border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[#00F0FF] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              SIGMASPIRE
            </span>
            <span className="text-white/20">|</span>
            <span className="px-2 py-0.5 rounded bg-[#0F1015] border border-white/[0.08] text-[#FAFAFC]">
              ACTIVE ROUTE: <span className="text-[#00F0FF]">{currentRoute === '/studio' ? `/studio/${selectedStrategyId}` : currentRoute}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBlueprintDrawer((prev) => !prev)}
              className={`px-3 py-1 rounded-lg font-mono text-[11px] flex items-center gap-1.5 transition-all border ${
                showBlueprintDrawer
                  ? 'bg-[#FF6B2C] text-[#070709] border-[#FF6B2C] font-semibold'
                  : 'bg-[#0F1015] text-[#FAFAFC] border-white/15 hover:border-[#00F0FF]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{showBlueprintDrawer ? 'Close 16-Page Matrix' : 'View All 16 Pages Matrix'}</span>
            </button>
            <button
              onClick={() => setDesignMdOpen(true)}
              className="hidden sm:flex px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[#8E929F] hover:text-white items-center gap-1"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>DESIGN.md</span>
            </button>
            <button
              onClick={() => setCmdOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08] text-[#8E929F] hover:text-white"
            >
              ⌘K
            </button>
          </div>
        </div>

        {/* Row 2: Scannable Quick-Jump Pill Bar Across All 16 Pages */}
        <div className="px-4 lg:px-8 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] font-mono">
          <span className="text-[10px] uppercase text-[#8E929F] mr-1 shrink-0">16 Routes:</span>
          {ALL_ROUTES.map((route) => {
            const isActive = currentRoute === route.id && !showBlueprintDrawer;
            return (
              <button
                key={route.id}
                onClick={() => navigateTo(route.id)}
                className={`px-2.5 py-1 rounded-md shrink-0 transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#00F0FF] text-[#070709] font-semibold shadow-[0_0_15px_rgba(0,240,255,0.35)]'
                    : 'bg-[#0F1015] text-[#8E929F] hover:text-white border border-white/[0.06]'
                }`}
              >
                <span>{route.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          ALL 16 PAGES INTERACTIVE BLUEPRINT MATRIX OVERLAY (When Toggled)
         ===================================================================== */}
      {showBlueprintDrawer && (
        <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0F1015] via-[#121521] to-[#0F1015] border border-white/[0.12] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-[#00F0FF] uppercase tracking-widest">
                // COMPLETE SIGMA 16-PAGE ARCHITECTURAL INDEX
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-[#FAFAFC] mt-1">
                Every Route & Compliance View — 100% Designed & Interactive
              </h1>
              <p className="text-xs text-[#8E929F] mt-1">
                Click any of the 16 cards below to launch that full-screen 3D page immediately.
              </p>
            </div>
            <button
              onClick={() => setShowBlueprintDrawer(false)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono text-[#FAFAFC] shrink-0"
            >
              Return to Active View →
            </button>
          </div>

          {['Repo Workspace', 'Public & Product', 'Auth Portal', 'Legal & SEBI'].map((groupName) => (
            <div key={groupName} className="space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#00F0FF]">
                <Layers className="w-4 h-4" />
                <span>{groupName} Routes</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ALL_ROUTES.filter((r) => r.group === groupName).map((route) => (
                  <Tilt3DCard
                    key={route.id}
                    onClick={() => navigateTo(route.id)}
                    className="p-5 cursor-pointer hover:border-[#00F0FF]/50 transition-all flex flex-col justify-between min-h-[150px]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-[#00F0FF] font-semibold">{route.path}</span>
                        <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[#FAFAFC] text-[10px]">
                          {route.badge}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#FAFAFC]">{route.label}</h3>
                      <p className="text-xs text-[#8E929F] leading-relaxed">{route.desc}</p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#FAFAFC]">
                      <span>Open Full Interactive Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#00F0FF]" />
                    </div>
                  </Tilt3DCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          MAIN PAGE ROUTER SWITCH (RENDERS THE ACTIVE PAGE OUT OF ALL 16)
         ===================================================================== */}
      {!showBlueprintDrawer && (
        <>
          {/* -----------------------------------------------------------------
              PAGE 1: /landing — 3D FUTURISTIC LANDING PAGE
             ----------------------------------------------------------------- */}
          {currentRoute === '/landing' && (
            <div>
              {renderFloatingNavbar()}

              {/* SUPAHERO + SCROLLTIDE 3D HERO */}
              <section className="relative mx-auto max-w-7xl px-6 pt-10 pb-20 lg:pt-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-6 z-10">
                    <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#0F1015] border border-white/[0.08] text-[11px] font-mono text-[#8E929F]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF]" />
                      <span>GITHUB.COM/QUANT-GT/SIGMA</span>
                      <span className="text-white/20">|</span>
                      <span className="text-[#10B981]">SEBI ALGO COMPLIANT CORE</span>
                    </div>

                    <h1 className="text-4xl sm:text-6xl lg:text-[66px] font-semibold tracking-[-0.04em] leading-[0.98] text-[#FAFAFC]">
                      Spatial Quantitative{' '}
                      <span className="bg-gradient-to-r from-[#FAFAFC] via-[#00F0FF] to-[#FF6B2C] bg-clip-text text-transparent">
                        Intelligence.
                      </span>
                    </h1>

                    <p className="max-w-xl text-base sm:text-lg text-[#8E929F] leading-relaxed">
                      Full-stack deterministic execution for <span className="text-[#FAFAFC] font-mono text-sm">Quant-gt/Sigma</span>. Deploy container fleets in <span className="text-[#00F0FF] font-mono text-sm">/deployments</span>, license verified alpha in <span className="text-[#00F0FF] font-mono text-sm">/marketplace</span>, code 3D volatility tensors in <span className="text-[#00F0FF] font-mono text-sm">/studio/[strategyId]</span>, and govern global risk in <span className="text-[#FF6B2C] font-mono text-sm">/citadel</span>.
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                      <button
                        onClick={() => navigateTo('/deployments')}
                        className="group px-6 py-3.5 rounded-xl bg-[#FAFAFC] text-[#070709] font-semibold text-sm hover:bg-[#00F0FF] transition-all flex items-center gap-2 shadow-[0_0_40px_rgba(0,240,255,0.22)]"
                      >
                        <span>Enter /deployments Fleet</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => navigateTo('/studio')}
                        className="px-5 py-3.5 rounded-xl bg-[#0F1015] hover:bg-white/[0.06] text-[#FAFAFC] border border-white/[0.1] text-sm font-medium transition-all flex items-center gap-2"
                      >
                        <Cpu className="w-4 h-4 text-[#00F0FF]" />
                        <span>Open /studio IDE</span>
                      </button>
                      <button
                        onClick={() => navigateTo('/live-terminals')}
                        className="px-5 py-3.5 rounded-xl bg-[#0F1015] hover:bg-white/[0.06] text-[#8E929F] hover:text-white border border-white/[0.08] text-sm font-mono transition-all"
                      >
                        /live-terminals →
                      </button>
                    </div>

                    <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] max-w-lg font-mono">
                      <div>
                        <div className="text-[11px] text-[#8E929F]">THROUGHPUT</div>
                        <div className="text-lg sm:text-xl font-semibold text-[#FAFAFC]">1.42M msg/s</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8E929F]">MEAN SHARPE</div>
                        <div className="text-lg sm:text-xl font-semibold text-[#10B981]">3.84 σ</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8E929F]">COLO LATENCY</div>
                        <div className="text-lg sm:text-xl font-semibold text-[#00F0FF]">380 μs</div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive 3D Hero Canvas */}
                  <div className="lg:col-span-5 relative">
                    <div className="relative h-[430px] sm:h-[470px] w-full rounded-3xl bg-gradient-to-b from-[#0F1015] to-[#070709] border border-white/[0.09] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
                      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none font-mono text-[11px]">
                        <span className="px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md border border-white/[0.08] text-[#8E929F]">
                          SCROLLTIDE // 3D ENGINE
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md border border-white/[0.08] text-[#00F0FF]">
                          60 FPS INTERACTIVE
                        </span>
                      </div>

                      <Universal3DCanvas mode={heroShape} />

                      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2 bg-[#070709]/85 backdrop-blur-xl p-1.5 rounded-xl border border-white/[0.08]">
                        {[
                          { id: 0, label: '01 Ribbed Torus' },
                          { id: 1, label: '02 Quantum Globe' },
                          { id: 2, label: '03 Helix Tensor' }
                        ].map((item) => (
                          <button
                            key={item.id}
                            onClick={() => setHeroShape(item.id)}
                            className={`flex-1 py-1.5 px-2 rounded-lg font-mono text-[11px] transition-all ${
                              heroShape === item.id
                                ? 'bg-white/12 text-[#FAFAFC] border border-white/15'
                                : 'text-[#8E929F] hover:text-white'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3DICONS + SCROLLTIDE BENTO SHOWCASING THE REPO ARCHITECTURE */}
              <section className="mx-auto max-w-7xl px-6 py-16 border-t border-white/[0.07]">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-widest text-[#00F0FF] mb-2">
                      // QUANT-GT/SIGMA ROUTE ARCHITECTURE
                    </div>
                    <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFC]">
                      Direct access to every Sigma subsystem.
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowBlueprintDrawer(true)}
                    className="text-xs font-mono text-[#00F0FF] hover:underline flex items-center gap-1"
                  >
                    Open Full 16-Page Blueprint Matrix <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  <Tilt3DCard onClick={() => navigateTo('/deployments')} className="md:col-span-6 p-7 cursor-pointer flex flex-col justify-between min-h-[250px]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <span className="text-[11px] font-mono text-[#00F0FF]">ROUTE 01 // /deployments</span>
                        <h3 className="text-xl font-semibold text-[#FAFAFC]">Live Container Fleet & Algo IDs</h3>
                        <p className="text-sm text-[#8E929F]">
                          Monitor active NSE/BSE & GIFT City containers in a 3D orbital topology ring with real-time Order-to-Trade Ratio (OTR) telemetry.
                        </p>
                      </div>
                      <Icon3DCube accent="#00F0FF" size={60} />
                    </div>
                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs text-[#10B981]">
                      <span>4 CONTAINERS ACTIVE • ₹16.6 Cr DEPLOYED</span>
                      <span className="text-[#FAFAFC]">Launch /deployments →</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard onClick={() => navigateTo('/studio')} className="md:col-span-6 p-7 cursor-pointer flex flex-col justify-between min-h-[250px]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <span className="text-[11px] font-mono text-[#FF6B2C]">ROUTE 02 // /studio/[strategyId]</span>
                        <h3 className="text-xl font-semibold text-[#FAFAFC]">3D Volatility Surface Quant IDE</h3>
                        <p className="text-sm text-[#8E929F]">
                          Write deterministic Python/Rust alpha signals alongside a drag-to-rotate 3D SVI volatility surface and Monte Carlo simulator.
                        </p>
                      </div>
                      <Icon3DTorus accent="#00F0FF" size={60} />
                    </div>
                    <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs text-[#00F0FF]">
                      <span>SVI MESH • 380μs CALIBRATION</span>
                      <span className="text-[#FAFAFC]">Open /studio IDE →</span>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard onClick={() => navigateTo('/marketplace')} className="md:col-span-4 p-6 cursor-pointer flex flex-col justify-between min-h-[220px]">
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-mono text-[#10B981]">ROUTE 03 // /marketplace</span>
                      <Icon3DOctahedron accent="#10B981" size={48} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#FAFAFC]">Verified Alpha Exchange</h3>
                      <p className="text-xs text-[#8E929F] mt-1">
                        Clone SEBI whitebox-verified index option and stat-arb models directly into your Studio.
                      </p>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard onClick={() => navigateTo('/staff-gate')} className="md:col-span-4 p-6 cursor-pointer flex flex-col justify-between min-h-[220px]">
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-mono text-[#00F0FF]">ROUTE 04 // /staff-gate</span>
                      <Icon3DGyro accent="#00F0FF" size={48} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#FAFAFC]">Level-4 Operator Airlock</h3>
                      <p className="text-xs text-[#8E929F] mt-1">
                        Hardware YubiKey + cryptographic challenge-response gate protecting Citadel risk controls.
                      </p>
                    </div>
                  </Tilt3DCard>

                  <Tilt3DCard onClick={() => navigateTo('/citadel')} className="md:col-span-4 p-6 cursor-pointer flex flex-col justify-between min-h-[220px]">
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-mono text-[#FF6B2C]">ROUTE 05 // /citadel</span>
                      <Icon3DCube accent="#FF6B2C" size={48} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#FAFAFC]">Citadel Risk & Kill-Switch</h3>
                      <p className="text-xs text-[#8E929F] mt-1">
                        Global multi-broker margin ledger, systemic liquidity sphere, and master emergency circuit breaker.
                      </p>
                    </div>
                  </Tilt3DCard>
                </div>
              </section>

              {/* CTA.GALLERY HORIZON GRID BANNER */}
              <section className="mx-auto max-w-7xl px-6 py-10">
                <div className="relative rounded-3xl bg-gradient-to-b from-[#11131B] to-[#070709] border border-white/[0.1] p-8 sm:p-12 text-center space-y-6 overflow-hidden">
                  <h2 className="text-3xl sm:text-4xl font-semibold text-[#FAFAFC]">
                    Ready to deploy on Quant-gt/Sigma?
                  </h2>
                  <div className="max-w-xl mx-auto flex items-center justify-between gap-2 bg-[#070709] border border-white/[0.12] rounded-xl px-4 py-3 font-mono text-xs sm:text-sm">
                    <span className="text-[#FAFAFC] truncate">$ git clone https://github.com/Quant-gt/Sigma.git</span>
                    <button
                      onClick={() => {
                        if (navigator.clipboard) navigator.clipboard.writeText('git clone https://github.com/Quant-gt/Sigma.git');
                        setCopiedClone(true);
                        setTimeout(() => setCopiedClone(false), 2000);
                      }}
                      className="px-3 py-1 rounded-lg bg-white/10 text-xs text-[#00F0FF]"
                    >
                      {copiedClone ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button onClick={() => navigateTo('/pricing')} className="px-6 py-3 rounded-xl bg-[#00F0FF] text-[#070709] font-semibold text-xs">
                      View Pricing Plans
                    </button>
                    <button onClick={() => navigateTo('/sebi-regulations')} className="px-6 py-3 rounded-xl bg-white/10 text-[#FAFAFC] font-mono text-xs">
                      Read SEBI Compliance Spec
                    </button>
                  </div>
                </div>
              </section>

              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 2: / (ROOT REDIRECTOR -> /deployments)
             ----------------------------------------------------------------- */}
          {currentRoute === '/' && (
            <div className="min-h-[calc(100vh-5rem)] flex flex-col">
              {renderWorkspaceHeader()}
              <div className="flex-1 flex items-center justify-center p-6">
                <Tilt3DCard className="max-w-xl w-full p-8 space-y-6 border-[#00F0FF]/30">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] font-mono text-xs">
                      HTTP 307 // ROOT SESSION ROUTER
                    </span>
                    <Icon3DGyro accent="#00F0FF" size={48} />
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-xs text-[#8E929F]">ROUTE: / (Redirects to /deployments)</div>
                    <h1 className="text-2xl font-semibold text-[#FAFAFC]">
                      Root Session Handshake & Automatic Redirect
                    </h1>
                    <p className="text-xs text-[#8E929F] leading-relaxed">
                      In production, hitting <span className="text-[#FAFAFC] font-mono">/</span> verifies your Ed25519 session token and immediately routes you into <span className="text-[#00F0FF] font-mono">/deployments</span>. You can inspect this handshake screen or toggle automatic redirect below.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#070709] border border-white/[0.08] font-mono text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#8E929F]">SOURCE ROUTE</span>
                      <span className="text-[#FAFAFC]">/ (Root Entry)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8E929F]">TARGET DESTINATION</span>
                      <span className="text-[#00F0FF]">/deployments</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8E929F]">SESSION TOKEN</span>
                      <span className="text-[#10B981]">VALID • ZK-VERIFIED</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs text-[#8E929F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoRedirectEnabled}
                        onChange={(e) => setAutoRedirectEnabled(e.target.checked)}
                        className="accent-[#00F0FF]"
                      />
                      <span>Auto-redirect after 1.4s</span>
                    </label>
                    <button
                      onClick={() => navigateTo('/deployments')}
                      className="px-6 py-3 rounded-xl bg-[#00F0FF] text-[#070709] font-semibold text-xs flex items-center gap-2"
                    >
                      <span>Proceed to /deployments Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </Tilt3DCard>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 3: /deployments — 3D FLEET COMMAND CENTER
             ----------------------------------------------------------------- */}
          {currentRoute === '/deployments' && (
            <div className="min-h-screen flex flex-col">
              {renderWorkspaceHeader()}
              <div className="mx-auto max-w-7xl w-full px-6 py-8 space-y-8">
                {/* Top Hero Row with 3D Orbital Container Topology */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-[11px] font-mono text-[#10B981]">
                      <Server className="w-3.5 h-3.5" />
                      <span>/deployments // LIVE EXECUTION FLEET</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAFAFC]">
                      Active Quantitative Containers
                    </h1>
                    <p className="text-sm text-[#8E929F] max-w-2xl">
                      Every running deployment is tagged with an exchange-registered SEBI Algo ID, real-time Order-to-Trade Ratio (OTR) governor, and direct link back to its source in <span className="text-[#00F0FF] font-mono">/studio/[strategyId]</span>.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="p-3.5 rounded-2xl bg-[#0F1015] border border-white/[0.08]">
                        <div className="text-[10px] font-mono text-[#8E929F]">TOTAL AUM DEPLOYED</div>
                        <div className="text-lg font-mono font-semibold text-[#FAFAFC]">₹16.60 Cr</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#0F1015] border border-white/[0.08]">
                        <div className="text-[10px] font-mono text-[#8E929F]">INTRADAY NET PNL</div>
                        <div className="text-lg font-mono font-semibold text-[#10B981]">+₹12,38,060</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#0F1015] border border-white/[0.08]">
                        <div className="text-[10px] font-mono text-[#8E929F]">FLEET OTR RATIO</div>
                        <div className="text-lg font-mono font-semibold text-[#00F0FF]">3.6 : 1 (SAFE)</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#0F1015] border border-white/[0.08]">
                        <div className="text-[10px] font-mono text-[#8E929F]">ACTIVE CONTAINERS</div>
                        <div className="text-lg font-mono font-semibold text-[#FAFAFC]">
                          {deployments.filter((d) => d.status === 'RUNNING').length} / {deployments.length}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3D Orbital Deployment Ring Canvas */}
                  <div className="lg:col-span-5 h-[260px] rounded-3xl bg-[#0F1015] border border-white/[0.09] relative overflow-hidden">
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-black/60 font-mono text-[10px] text-[#00F0FF]">
                      3D CONTAINER TOPOLOGY RING
                    </div>
                    <Universal3DCanvas mode={4} />
                  </div>
                </div>

                {/* Deployment Cards Grid */}
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[#FAFAFC] font-mono">
                    RUNNING & STAGED CONTAINERS ({deployments.length})
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigateTo('/marketplace')}
                      className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-[#FAFAFC] flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#00F0FF]" />
                      <span>Add from /marketplace</span>
                    </button>
                    <button
                      onClick={() => navigateTo('/citadel')}
                      className="px-4 py-2 rounded-xl bg-[#FF6B2C]/15 hover:bg-[#FF6B2C]/25 border border-[#FF6B2C]/30 text-xs font-mono text-[#FF6B2C]"
                    >
                      Global Kill-Switch (/citadel) →
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {deployments.map((dep) => (
                    <Tilt3DCard key={dep.id} className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#00F0FF]">{dep.algoId}</span>
                            <span className="text-white/20">•</span>
                            <span className="text-[#8E929F]">{dep.venue}</span>
                          </div>
                          <h3 className="text-lg font-semibold text-[#FAFAFC] mt-1">{dep.name}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold ${
                            dep.status === 'RUNNING'
                              ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                              : 'bg-[#FF6B2C]/15 text-[#FF6B2C] border border-[#FF6B2C]/30'
                          }`}
                        >
                          ● {dep.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-[#070709] border border-white/[0.06] font-mono text-xs">
                        <div>
                          <div className="text-[10px] text-[#8E929F]">CAPITAL</div>
                          <div className="text-[#FAFAFC]">{dep.capital}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">INTRADAY PNL</div>
                          <div className="text-[#10B981]">{dep.pnl}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">SHARPE</div>
                          <div className="text-[#00F0FF]">{dep.sharpe} σ</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">SEBI OTR</div>
                          <div className="text-[#FAFAFC]">{dep.otr}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          onClick={() => navigateTo('/studio', dep.strategyId)}
                          className="text-xs font-mono text-[#00F0FF] hover:underline flex items-center gap-1"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>Inspect in /studio/{dep.strategyId}</span>
                        </button>
                        <button
                          onClick={() => toggleDeploymentStatus(dep.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-mono text-[#FAFAFC] flex items-center gap-1.5"
                        >
                          {dep.status === 'RUNNING' ? (
                            <>
                              <Pause className="w-3.5 h-3.5 text-[#FF6B2C]" />
                              <span>Pause Container</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 text-[#10B981]" />
                              <span>Resume Container</span>
                            </>
                          )}
                        </button>
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 4: /marketplace — 3D QUANT STRATEGY MARKETPLACE
             ----------------------------------------------------------------- */}
          {currentRoute === '/marketplace' && (
            <div className="min-h-screen flex flex-col">
              {renderWorkspaceHeader()}
              <div className="mx-auto max-w-7xl w-full px-6 py-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-[#00F0FF] uppercase tracking-widest">
                      // /marketplace • VERIFIED QUANTITATIVE ALPHA EXCHANGE
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold text-[#FAFAFC] mt-1">
                      3D Strategy Marketplace
                    </h1>
                    <p className="text-sm text-[#8E929F] max-w-2xl mt-1">
                      Every published model includes cryptographic backtest verification, SEBI whitebox logic disclosure, and one-click cloning into <span className="text-[#00F0FF] font-mono">/studio/[strategyId]</span> or <span className="text-[#00F0FF] font-mono">/deployments</span>.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 bg-[#0F1015] p-1.5 rounded-xl border border-white/[0.08] font-mono text-xs">
                    {['All', 'Index Options', 'Stat-Arb Equities', 'Volatility Dispersion', 'Intraday Momentum'].map(
                      (cat) => (
                        <button
                          key={cat}
                          onClick={() => setMarketFilter(cat)}
                          className={`px-3 py-1.5 rounded-lg transition-all ${
                            marketFilter === cat ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F] hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {MARKETPLACE_STRATEGIES.filter(
                    (s) => marketFilter === 'All' || s.category === marketFilter
                  ).map((strat, idx) => (
                    <Tilt3DCard key={strat.id} className="p-6 flex flex-col justify-between space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981]">
                              {strat.sebiTag}
                            </span>
                            <span className="text-[#8E929F]">{strat.category}</span>
                          </div>
                          <h3 className="text-xl font-semibold text-[#FAFAFC]">{strat.title}</h3>
                          <p className="text-xs text-[#8E929F] leading-relaxed">{strat.desc}</p>
                        </div>
                        {idx % 2 === 0 ? <Icon3DCube accent="#00F0FF" size={52} /> : <Icon3DOctahedron accent="#10B981" size={52} />}
                      </div>

                      <div className="grid grid-cols-4 gap-2 p-3.5 rounded-xl bg-[#070709] border border-white/[0.07] font-mono text-xs">
                        <div>
                          <div className="text-[10px] text-[#8E929F]">SHARPE</div>
                          <div className="text-[#10B981] font-semibold">{strat.sharpe}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">MAX DD</div>
                          <div className="text-[#FF6B2C]">{strat.maxDd}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">HIST CAGR</div>
                          <div className="text-[#FAFAFC]">{strat.cagr}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#8E929F]">LICENSE</div>
                          <div className="text-[#00F0FF]">{strat.fee}</div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          onClick={() => navigateTo('/studio', strat.id)}
                          className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-[#FAFAFC] flex items-center gap-1.5"
                        >
                          <Code2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          <span>Open in /studio/{strat.id}</span>
                        </button>
                        <button
                          onClick={() => deployFromMarketplace(strat)}
                          className="px-4 py-2 rounded-xl bg-[#00F0FF] hover:bg-[#FAFAFC] text-[#070709] font-semibold text-xs flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Deploy to /deployments</span>
                        </button>
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 5: /studio/[strategyId] — 3D SPATIAL STRATEGY STUDIO IDE
             ----------------------------------------------------------------- */}
          {currentRoute === '/studio' && (
            <div className="h-[calc(100vh-5.2rem)] flex flex-col bg-[#070709] overflow-hidden">
              {renderWorkspaceHeader()}
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* LEFT PANE: DETERMINISTIC PYTHON / RUST SIGNAL CODE EDITOR */}
                <aside className="w-full lg:w-96 bg-[#0B0C10] border-b lg:border-b-0 lg:border-r border-white/[0.07] p-4 flex flex-col justify-between overflow-y-auto shrink-0">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-mono text-[#00F0FF]">DYNAMIC ROUTE PARAMETER</div>
                        <div className="text-sm font-mono font-semibold text-[#FAFAFC]">
                          /studio/{selectedStrategyId}
                        </div>
                      </div>
                      <select
                        value={selectedStrategyId}
                        onChange={(e) => setSelectedStrategyId(e.target.value)}
                        className="bg-[#0F1015] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-mono text-[#00F0FF]"
                      >
                        <option value="strat-sigma-01">strat-sigma-01 (Gamma)</option>
                        <option value="strat-sigma-02">strat-sigma-02 (StatArb)</option>
                        <option value="strat-sigma-03">strat-sigma-03 (Dispersion)</option>
                        <option value="strat-sigma-04">strat-sigma-04 (L3 Sweep)</option>
                      </select>
                    </div>

                    {/* Deterministic Code Block */}
                    <div className="rounded-2xl bg-[#070709] border border-white/[0.08] p-3.5 font-mono text-[11px] leading-relaxed text-[#FAFAFC] overflow-x-auto">
                      <div className="flex items-center justify-between text-[10px] text-[#8E929F] pb-2 mb-2 border-b border-white/[0.06]">
                        <span>signal_tensor.py • AST VERIFIED</span>
                        <span className="text-[#10B981]">● SEBI WHITEBOX</span>
                      </div>
                      <pre className="text-[11px] text-[#00F0FF]/90">
{`@sigma.strategy(id="${selectedStrategyId}")
def compute_alpha_surface(l3_book, svi_mesh):
    # Lookback: ${lookback}h | Threshold: ${sigmaThreshold}σ
    skew_z = svi_mesh.z_score(lookback=${lookback})
    if abs(skew_z) > ${sigmaThreshold}:
        return OrderTensor(
            venue="NSE_FO",
            delta_neutral=True,
            max_otr=8.0
        )
    return Hold()`}
                      </pre>
                    </div>

                    {/* Hyperparameter Sliders */}
                    <div className="p-3.5 rounded-2xl bg-[#0F1015] border border-white/[0.07] space-y-3.5">
                      <div className="text-[11px] font-mono text-[#8E929F] flex justify-between">
                        <span>HYPERPARAMETER TUNING</span>
                        <span className="text-[#00F0FF]">LIVE 3D MESH</span>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-[#8E929F]">Sigma Entry Threshold</span>
                          <span className="text-[#FAFAFC]">{sigmaThreshold.toFixed(1)} σ</span>
                        </div>
                        <input
                          type="range"
                          min="1.2"
                          max="4.2"
                          step="0.1"
                          value={sigmaThreshold}
                          onChange={(e) => setSigmaThreshold(parseFloat(e.target.value))}
                          className="w-full accent-[#00F0FF] h-1 bg-white/10 rounded-lg"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-[#8E929F]">Lookback Horizon</span>
                          <span className="text-[#FAFAFC]">{lookback}h</span>
                        </div>
                        <input
                          type="range"
                          min="12"
                          max="96"
                          step="4"
                          value={lookback}
                          onChange={(e) => setLookback(parseInt(e.target.value, 10))}
                          className="w-full accent-[#00F0FF] h-1 bg-white/10 rounded-lg"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-[#8E929F]">3D Surface Grid Density</span>
                          <span className="text-[#FAFAFC]">{tensorDepth}×{tensorDepth}</span>
                        </div>
                        <input
                          type="range"
                          min="12"
                          max="24"
                          step="2"
                          value={tensorDepth}
                          onChange={(e) => setTensorDepth(parseInt(e.target.value, 10))}
                          className="w-full accent-[#FF6B2C] h-1 bg-white/10 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setIsSimulating(true);
                        setStudioSharpe(+(3.3 + Math.random() * 0.9).toFixed(2));
                        setTimeout(() => setIsSimulating(false), 1000);
                      }}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono text-[#FAFAFC] flex items-center justify-center gap-2"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin text-[#00F0FF]' : ''}`} />
                      <span>Run Monte Carlo Wave</span>
                    </button>
                    <button
                      onClick={() => navigateTo('/deployments')}
                      className="w-full py-2.5 rounded-xl bg-[#00F0FF] hover:bg-[#FAFAFC] text-[#070709] font-semibold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Push Container to /deployments</span>
                    </button>
                  </div>
                </aside>

                {/* CENTER 3D SPATIAL VOLATILITY VIEWPORT */}
                <main className="flex-1 flex flex-col relative bg-[#070709] min-h-[360px]">
                  <div className="p-3.5 flex items-center justify-between border-b border-white/[0.07] bg-[#0B0C10]/70 backdrop-blur-md z-10">
                    <span className="font-mono text-xs text-[#00F0FF]">
                      2D VOLATILITY, PAYOFF & GREEKS TERMINAL
                    </span>
                    <div className="flex gap-1 bg-[#0F1015] p-1 rounded-xl border border-white/[0.08] font-mono text-[11px]">
                      {['iv-skew', 'payoff', 'greeks'].map((m) => (
                        <button
                          key={m}
                          onClick={() => setRenderMode(m)}
                          className={`px-2.5 py-1 rounded-lg uppercase ${
                            renderMode === m ? 'bg-[#00F0FF] text-[#070709] font-bold' : 'text-[#8E929F]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative flex-1">
                    <WorkspaceSpatialCanvas
                      renderMode={renderMode}
                      sigmaThreshold={sigmaThreshold}
                      lookback={lookback}
                      tensorDepth={tensorDepth}
                      isSimulating={isSimulating}
                    />
                    <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-3 pointer-events-none">
                      <div className="p-3 rounded-xl bg-[#0F1015]/85 backdrop-blur-md border border-white/[0.08] font-mono">
                        <div className="text-[10px] text-[#8E929F]">SIMULATED SHARPE</div>
                        <div className="text-lg font-semibold text-[#10B981]">{studioSharpe} σ</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0F1015]/85 backdrop-blur-md border border-white/[0.08] font-mono">
                        <div className="text-[10px] text-[#8E929F]">NET VEGA EXPOSURE</div>
                        <div className="text-lg font-semibold text-[#00F0FF]">+0.042 Δ</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0F1015]/85 backdrop-blur-md border border-white/[0.08] font-mono">
                        <div className="text-[10px] text-[#8E929F]">BACKTEST HASH</div>
                        <div className="text-sm font-semibold text-[#FAFAFC] truncate">0x88F2...C41A</div>
                      </div>
                    </div>
                  </div>
                </main>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 6: /staff-gate — INTERNAL LEVEL-4 CLEARANCE AIRLOCK
             ----------------------------------------------------------------- */}
          {currentRoute === '/staff-gate' && (
            <div className="min-h-screen flex flex-col">
              {renderWorkspaceHeader()}
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 p-8 sm:p-12 flex items-center justify-center border-r border-white/[0.07]">
                  <div className="max-w-md w-full space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 font-mono text-xs text-[#FF6B2C]">
                      <Fingerprint className="w-4 h-4" />
                      <span>/staff-gate // LEVEL-4 HARDWARE AIRLOCK</span>
                    </div>

                    <h1 className="text-3xl font-semibold text-[#FAFAFC]">
                      Internal Staff & Risk Operator Gate
                    </h1>
                    <p className="text-xs text-[#8E929F] leading-relaxed">
                      Access to <span className="text-[#FAFAFC] font-mono">/citadel</span> (Global Risk & Emergency Kill-Switch) requires cryptographic hardware token verification and immutable audit session logging.
                    </p>

                    <div className="space-y-4 p-5 rounded-2xl bg-[#0F1015] border border-white/[0.08]">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#8E929F] mb-1">
                          OPERATOR CLEARANCE ROLE
                        </label>
                        <select className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-xs font-mono text-[#FAFAFC]">
                          <option>Chief Risk Officer (Citadel Full Write)</option>
                          <option>Site Reliability Operator (Container Drain)</option>
                          <option>SEBI Compliance Auditor (Read-Only Ledger)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-[#8E929F] mb-1">
                          YUBIKEY OTP / HARDWARE CHALLENGE
                        </label>
                        <input
                          type="text"
                          value={yubiKeyToken}
                          onChange={(e) => setYubiKeyToken(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#070709] border border-white/10 text-xs font-mono text-[#00F0FF]"
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-[#10B981]">
                        <span>● HARDWARE KEY DETECTED</span>
                        <span>FIDO2 / WEBAUTHN</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setStaffVerified(true);
                        setTimeout(() => navigateTo('/citadel'), 450);
                      }}
                      className="w-full py-3.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FAFAFC] text-[#070709] font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,107,44,0.35)]"
                    >
                      <Key className="w-4 h-4" />
                      <span>Verify Hardware Token & Enter /citadel →</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 relative bg-[#050608] min-h-[400px] flex flex-col justify-between p-8">
                  <div className="font-mono text-xs text-[#8E929F] flex justify-between">
                    <span>4D CRYPTOGRAPHIC CHALLENGE LATTICE</span>
                    <span className="text-[#00F0FF]">CLEARANCE: {staffVerified ? 'GRANTED' : 'PENDING'}</span>
                  </div>
                  <div className="flex-1 my-4">
                    <AuthCryptoLatticeCanvas entropyLevel={3.2} isVerifying={staffVerified} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 7: /citadel — GLOBAL RISK, TREASURY & KILL-SWITCH CORE
             ----------------------------------------------------------------- */}
          {currentRoute === '/citadel' && (
            <div className="min-h-screen flex flex-col">
              {renderWorkspaceHeader()}
              <div className="mx-auto max-w-7xl w-full px-6 py-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 font-mono text-xs text-[#FF6B2C]">
                      <Shield className="w-3.5 h-3.5" />
                      <span>/citadel // GLOBAL RISK & TREASURY CORE</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold text-[#FAFAFC]">
                      Citadel Systemic Risk Nerve Center
                    </h1>
                    <p className="text-sm text-[#8E929F]">
                      Real-time cross-broker margin utilization, exchange Order-to-Trade Ratio (OTR) compliance throttles, and the two-step Master Emergency Circuit Breaker.
                    </p>

                    {/* Master Emergency Kill-Switch Box */}
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-[#1A0D0D] to-[#0F1015] border border-[#FF6B2C]/40 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-mono text-[#FF6B2C] font-semibold">
                            MASTER EMERGENCY CIRCUIT BREAKER
                          </div>
                          <div className="text-xs text-[#8E929F]">
                            Immediately cancels all open NSE/BSE/GIFT orders and flattens active containers in /deployments.
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded font-mono text-[10px] bg-black/50 text-[#FAFAFC]">
                          {killSwitchTriggered ? 'HALTED' : killSwitchArmed ? 'ARMED' : 'STANDBY'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => setKillSwitchArmed((prev) => !prev)}
                          className={`px-4 py-2.5 rounded-xl font-mono text-xs border transition-all ${
                            killSwitchArmed
                              ? 'bg-[#FF6B2C] text-[#070709] font-semibold border-[#FF6B2C]'
                              : 'bg-white/5 text-[#FAFAFC] border-white/15'
                          }`}
                        >
                          {killSwitchArmed ? '✓ Step 1: Kill-Switch Armed' : 'Step 1: Arm Circuit Breaker'}
                        </button>
                        <button
                          disabled={!killSwitchArmed}
                          onClick={() => {
                            setKillSwitchTriggered(true);
                            setDeployments((prev) => prev.map((d) => ({ ...d, status: 'PAUSED' })));
                          }}
                          className={`px-5 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all ${
                            killSwitchArmed
                              ? 'bg-red-500 text-white hover:bg-red-400 shadow-[0_0_25px_rgba(239,68,68,0.5)]'
                              : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          Step 2: EXECUTE GLOBAL FLATTEN & HALT
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3D Systemic Liquidity Sphere */}
                  <div className="lg:col-span-5 h-[300px] rounded-3xl bg-[#0F1015] border border-white/[0.09] relative overflow-hidden">
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-black/60 font-mono text-[10px] text-[#FF6B2C]">
                      CITADEL 3D SYSTEMIC RISK SPHERE
                    </div>
                    <Universal3DCanvas mode={1} />
                  </div>
                </div>

                {/* Multi-Broker Margin Ledger */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { broker: 'Symphony XTS (NSE Colo)', marginUsed: '₹8.40 Cr / ₹12.0 Cr', util: '70%', status: 'HEALTHY' },
                    { broker: 'Zerodha Kite Institutional', marginUsed: '₹4.10 Cr / ₹6.0 Cr', util: '68%', status: 'HEALTHY' },
                    { broker: 'GIFT City FIX Gateway', marginUsed: '₹4.10 Cr / ₹8.0 Cr', util: '51%', status: 'HEALTHY' }
                  ].map((b, i) => (
                    <Tilt3DCard key={i} className="p-5 space-y-2">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#00F0FF]">{b.broker}</span>
                        <span className="text-[#10B981]">{b.status}</span>
                      </div>
                      <div className="text-lg font-mono font-semibold text-[#FAFAFC]">{b.marginUsed}</div>
                      <div className="text-xs font-mono text-[#8E929F]">Margin Utilization: {b.util}</div>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 8: /auth — SIGN IN & SIGN UP CRYPTOGRAPHIC PORTAL
             ----------------------------------------------------------------- */}
          {currentRoute === '/auth' && (
            <div className="min-h-[calc(100vh-5rem)] grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 border-r border-white/[0.07]">
                <div className="w-full max-w-md space-y-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[#00F0FF]">
                      <Shield className="w-3.5 h-3.5" />
                      /auth // ZERO-KNOWLEDGE SESSION HANDSHAKE
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#FAFAFC]">
                      {authMode === 'signin'
                        ? 'Sign in to Sigma Workspace'
                        : authMode === 'signup'
                        ? 'Provision Quant-gt Node'
                        : 'Bind Broker API & Static IP'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-3 p-1 rounded-xl bg-[#0F1015] border border-white/[0.08] text-xs font-medium">
                    {[
                      { id: 'signin', label: 'Sign In' },
                      { id: 'signup', label: 'Sign Up' },
                      { id: 'broker', label: 'Broker API' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setAuthMode(tab.id)}
                        className={`py-2 rounded-lg transition-all ${
                          authMode === tab.id ? 'bg-white/10 text-[#FAFAFC]' : 'text-[#8E929F]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setIsAuthenticating(true);
                      setTimeout(() => {
                        setIsAuthenticating(false);
                        navigateTo('/deployments');
                      }, 500);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#8E929F] mb-1">
                        Quantitative Identity (Email)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1015] border border-white/[0.1] text-sm font-mono text-[#FAFAFC]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#8E929F] mb-1">
                        SEBI Whitelisted Static IP
                      </label>
                      <input
                        type="text"
                        value={staticIp}
                        onChange={(e) => setStaticIp(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1015] border border-white/[0.1] text-sm font-mono text-[#00F0FF]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#8E929F] mb-1">
                        Private Passkey / TOTP Cipher
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F1015] border border-white/[0.1] text-sm font-mono text-[#FAFAFC]"
                      />
                    </div>

                    <div className="p-3 rounded-xl bg-[#0A0B0E] border border-white/[0.06] font-mono text-[11px]">
                      <div className="text-[#8E929F]">SHA-256 SESSION ENTROPY</div>
                      <div className="text-[#00F0FF] truncate">{liveEntropyHash}</div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#FAFAFC] hover:bg-[#00F0FF] text-[#070709] font-semibold text-sm transition-all"
                    >
                      {isAuthenticating ? 'Verifying Proof...' : 'Authenticate & Route to /deployments →'}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-6 relative bg-[#050608] flex flex-col justify-between p-8 min-h-[380px]">
                <div className="font-mono text-xs text-[#8E929F]">4D TESSERACT SESSION VERIFIER</div>
                <div className="flex-1 my-4">
                  <AuthCryptoLatticeCanvas entropyLevel={2.2} isVerifying={isAuthenticating} />
                </div>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 9: /blog — QUANT RESEARCH & ENGINEERING ARTICLES
             ----------------------------------------------------------------- */}
          {currentRoute === '/blog' && (
            <div>
              {renderFloatingNavbar()}
              <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-[#00F0FF] uppercase tracking-widest">
                      // /blog • SIGMA QUANT RESEARCH & ENGINEERING LOGS
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-semibold text-[#FAFAFC] mt-1">
                      Blog & Quantitative Papers
                    </h1>
                  </div>
                  <div className="flex flex-wrap gap-1.5 bg-[#0F1015] p-1.5 rounded-xl border border-white/[0.08] font-mono text-xs">
                    {['All', 'SEBI Algo Compliance', 'Tensor Execution', 'Microstructure'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setBlogFilter(tag)}
                        className={`px-3 py-1.5 rounded-lg ${
                          blogFilter === tag ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F]'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Featured 3D Interactive Research Banner */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl bg-[#0F1015] border border-white/[0.09] p-6 sm:p-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <span className="px-2.5 py-1 rounded bg-[#00F0FF]/15 text-[#00F0FF] font-mono text-xs">
                      FEATURED MONOGRAPH • NOV 2026
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#FAFAFC]">
                      {BLOG_ARTICLES[0].title}
                    </h2>
                    <p className="text-sm text-[#8E929F] leading-relaxed">{BLOG_ARTICLES[0].excerpt}</p>
                    <div className="p-3 rounded-xl bg-[#070709] border border-white/[0.07] font-mono text-xs text-[#00F0FF]">
                      {BLOG_ARTICLES[0].formula}
                    </div>
                    <button
                      onClick={() => setSelectedBlog(BLOG_ARTICLES[0])}
                      className="px-5 py-2.5 rounded-xl bg-[#FAFAFC] text-[#070709] font-semibold text-xs"
                    >
                      Read Full Technical Paper →
                    </button>
                  </div>
                  <div className="lg:col-span-5 h-[240px] rounded-2xl bg-[#070709] border border-white/[0.07] overflow-hidden">
                    <Universal3DCanvas mode={2} />
                  </div>
                </div>

                {/* Article Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {BLOG_ARTICLES.filter((b) => blogFilter === 'All' || b.tag === blogFilter).map((article) => (
                    <Tilt3DCard
                      key={article.id}
                      onClick={() => setSelectedBlog(article)}
                      className="p-6 cursor-pointer flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between font-mono text-[11px] text-[#00F0FF]">
                          <span>{article.tag}</span>
                          <span className="text-[#8E929F]">{article.readTime}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-[#FAFAFC]">{article.title}</h3>
                        <p className="text-xs text-[#8E929F] leading-relaxed">{article.excerpt}</p>
                      </div>
                      <div className="space-y-3">
                        <div className="p-2.5 rounded-lg bg-[#070709] border border-white/[0.06] font-mono text-[10px] text-[#10B981] truncate">
                          {article.formula}
                        </div>
                        <div className="text-xs font-mono text-[#FAFAFC] flex items-center justify-between">
                          <span>Open Interactive Reader</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#00F0FF]" />
                        </div>
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 10: /pricing — 3D PRICING PLANS & COMPUTE ESTIMATOR
             ----------------------------------------------------------------- */}
          {currentRoute === '/pricing' && (
            <div>
              {renderFloatingNavbar()}
              <div className="mx-auto max-w-7xl px-6 py-12 space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <div className="text-xs font-mono text-[#00F0FF] uppercase tracking-widest">
                    // /pricing • TRANSPARENT QUANTITATIVE INFRASTRUCTURE TIERS
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-semibold text-[#FAFAFC]">
                    Deterministic Compute Pricing
                  </h1>

                  <div className="flex items-center justify-center gap-4 pt-2">
                    <div className="flex items-center gap-1 bg-[#0F1015] p-1 rounded-xl border border-white/[0.08] font-mono text-xs">
                      <button
                        onClick={() => setBillingAnnual(false)}
                        className={`px-3 py-1.5 rounded-lg ${!billingAnnual ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F]'}`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingAnnual(true)}
                        className={`px-3 py-1.5 rounded-lg ${billingAnnual ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F]'}`}
                      >
                        Annual (-20%)
                      </button>
                    </div>

                    <div className="flex items-center gap-1 bg-[#0F1015] p-1 rounded-xl border border-white/[0.08] font-mono text-xs">
                      <button
                        onClick={() => setCurrency('INR')}
                        className={`px-3 py-1.5 rounded-lg ${currency === 'INR' ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F]'}`}
                      >
                        INR (₹)
                      </button>
                      <button
                        onClick={() => setCurrency('USD')}
                        className={`px-3 py-1.5 rounded-lg ${currency === 'USD' ? 'bg-[#00F0FF] text-[#070709] font-semibold' : 'text-[#8E929F]'}`}
                      >
                        USD ($)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      name: '01 // QUANT SANDBOX',
                      price: currency === 'INR' ? '₹0' : '$0',
                      period: 'Forever Free',
                      desc: 'For quantitative researchers building & backtesting in /studio.',
                      features: [
                        'Full 3D /studio/[strategyId] IDE',
                        '2 Paper /deployments Containers',
                        'Public /live-terminals Stream',
                        'Community /marketplace Access'
                      ],
                      cta: 'Start Free in /studio',
                      highlight: false
                    },
                    {
                      name: '02 // ALPHA ARCHITECT',
                      price: currency === 'INR' ? (billingAnnual ? '₹11,999' : '₹14,999') : billingAnnual ? '$159' : '$199',
                      period: 'per month',
                      desc: 'For active prop desks & SEBI-compliant retail/HNI algo deployments.',
                      features: [
                        '12 Concurrent Live /deployments Pods',
                        'SEBI Static IP Whitelisting Bridge',
                        'Sub-400μs NSE/BSE Colocation Routing',
                        'Real-Time OTR Governor & Kill-Switch'
                      ],
                      cta: 'Provision Alpha Node',
                      highlight: true
                    },
                    {
                      name: '03 // CITADEL INSTITUTIONAL',
                      price: currency === 'INR' ? '₹85,000+' : '$990+',
                      period: 'per month',
                      desc: 'Dedicated risk cluster with /staff-gate & /citadel multi-broker treasury.',
                      features: [
                        'Unlimited Dedicated FPGA/Rust Pods',
                        'Full /citadel Global Risk & Margin Core',
                        'Hardware YubiKey /staff-gate Airlock',
                        'Custom SEBI Audit Ledger & Drop-Copy'
                      ],
                      cta: 'Unlock Citadel Tier',
                      highlight: false
                    }
                  ].map((tier, idx) => (
                    <Tilt3DCard
                      key={idx}
                      className={`p-7 flex flex-col justify-between space-y-6 ${
                        tier.highlight ? 'border-[#00F0FF]/50 shadow-[0_0_50px_rgba(0,240,255,0.12)]' : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-[#00F0FF]">{tier.name}</span>
                          {idx === 0 ? <Icon3DCube size={44} /> : idx === 1 ? <Icon3DTorus size={44} /> : <Icon3DOctahedron size={44} />}
                        </div>
                        <div>
                          <span className="text-4xl font-semibold text-[#FAFAFC] font-mono">{tier.price}</span>
                          <span className="text-xs text-[#8E929F] ml-2 font-mono">{tier.period}</span>
                        </div>
                        <p className="text-xs text-[#8E929F]">{tier.desc}</p>
                        <ul className="space-y-2.5 pt-2 border-t border-white/[0.07] text-xs">
                          {tier.features.map((f, i) => (
                            <li key={i} className="flex items-center gap-2 text-[#FAFAFC]">
                              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        onClick={() => navigateTo('/auth')}
                        className={`w-full py-3 rounded-xl font-semibold text-xs transition-all ${
                          tier.highlight
                            ? 'bg-[#00F0FF] text-[#070709] hover:bg-[#FAFAFC]'
                            : 'bg-white/10 text-[#FAFAFC] hover:bg-white/15'
                        }`}
                      >
                        {tier.cta} →
                      </button>
                    </Tilt3DCard>
                  ))}
                </div>

                {/* Interactive Compute Cost Estimator */}
                <div className="p-6 sm:p-8 rounded-3xl bg-[#0F1015] border border-white/[0.09] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8 space-y-3">
                    <div className="text-xs font-mono text-[#00F0FF]">INTERACTIVE CONTAINER COST ESTIMATOR</div>
                    <h3 className="text-xl font-semibold text-[#FAFAFC]">
                      Active Strategy Containers in /deployments: <span className="text-[#00F0FF] font-mono">{calcNodes} Pods</span>
                    </h3>
                    <input
                      type="range"
                      min="1"
                      max="32"
                      value={calcNodes}
                      onChange={(e) => setCalcNodes(parseInt(e.target.value, 10))}
                      className="w-full accent-[#00F0FF]"
                    />
                  </div>
                  <div className="md:col-span-4 text-right font-mono">
                    <div className="text-xs text-[#8E929F]">ESTIMATED MONTHLY COMPUTE</div>
                    <div className="text-3xl font-semibold text-[#10B981]">
                      {currency === 'INR' ? `₹${(calcNodes * 2400).toLocaleString()}` : `$${calcNodes * 29}`}/mo
                    </div>
                  </div>
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 11: /live-terminals — PUBLIC 3D DOM & TELEMETRY STREAM
             ----------------------------------------------------------------- */}
          {currentRoute === '/live-terminals' && (
            <div>
              {renderFloatingNavbar()}
              <div className="mx-auto max-w-7xl px-6 py-10 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-[#10B981] uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
                      <span>/live-terminals • REAL-TIME 3D DEPTH-OF-MARKET & SIGNAL STREAM</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold text-[#FAFAFC] mt-1">
                      Sigma Public Telemetry Terminal
                    </h1>
                  </div>
                  <button
                    onClick={() => navigateTo('/studio')}
                    className="px-4 py-2 rounded-xl bg-[#00F0FF] text-[#070709] font-semibold text-xs font-mono"
                  >
                    Open Full /studio IDE →
                  </button>
                </div>

                {/* 3D Orderbook Canyon + Live Tick Stream */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 h-[420px] rounded-3xl bg-[#0F1015] border border-white/[0.09] relative overflow-hidden">
                    <div className="absolute top-4 left-4 right-4 z-10 flex justify-between font-mono text-xs">
                      <span className="px-3 py-1 rounded bg-black/60 text-[#10B981]">
                        BIDS (L3 QUEUE) • NIFTY FUTURES
                      </span>
                      <span className="px-3 py-1 rounded bg-black/60 text-[#FF6B2C]">
                        ASKS (L3 QUEUE) • 3D DOM CANYON
                      </span>
                    </div>
                    <Universal3DCanvas mode={3} />
                  </div>

                  <div className="lg:col-span-4 rounded-3xl bg-[#0F1015] border border-white/[0.09] p-5 flex flex-col justify-between font-mono text-xs">
                    <div className="space-y-3">
                      <div className="text-[#00F0FF] font-semibold border-b border-white/[0.07] pb-2">
                        COLOCATION NODE LATENCY MAP
                      </div>
                      {[
                        { node: 'Mumbai BKC (NSE-FO Primary)', rtt: '0.38 ms', status: 'OPTIMAL' },
                        { node: 'GIFT City Gandhinagar (SGX/IFSC)', rtt: '1.12 ms', status: 'OPTIMAL' },
                        { node: 'Tokyo TY3 (Nikkei Cross-Arb)', rtt: '41.4 ms', status: 'SYNCED' },
                        { node: 'London LD4 (FX Liquidity)', rtt: '68.2 ms', status: 'SYNCED' }
                      ].map((n, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#070709] border border-white/[0.06] flex justify-between">
                          <div>
                            <div className="text-[#FAFAFC]">{n.node}</div>
                            <div className="text-[10px] text-[#10B981]">{n.status}</div>
                          </div>
                          <div className="text-[#00F0FF] font-semibold">{n.rtt}</div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[11px] text-[#00F0FF]">
                      STREAMING 1.42M L3 TICKS/SEC ZERO PACKET LOSS
                    </div>
                  </div>
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 12: /legal — UNIFIED LEGAL & COMPLIANCE COMMAND HUB
             ----------------------------------------------------------------- */}
          {currentRoute === '/legal' && (
            <div>
              {renderFloatingNavbar()}
              {renderLegalSubNav()}
              <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
                <div className="p-8 rounded-3xl bg-[#0F1015] border border-white/[0.09] space-y-4">
                  <div className="text-xs font-mono text-[#00F0FF]">/legal // CRYPTOGRAPHICALLY VERIFIED REGULATORY HUB</div>
                  <h1 className="text-3xl sm:text-4xl font-semibold text-[#FAFAFC]">
                    Sigma Legal, Risk & SEBI Compliance Suite
                  </h1>
                  <p className="text-sm text-[#8E929F] max-w-3xl">
                    Quant-gt/Sigma operates strictly as a non-custodial technical execution and quantitative modeling software platform. Inspect all four regulatory specifications below:
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    {
                      route: '/risk-disclosure',
                      title: '01 // Risk Disclosure & 3D VaR Model',
                      desc: 'Interactive 3D fat-tail Value-at-Risk (VaR) visualizer, derivatives leverage disclosure, and latency slippage risks.'
                    },
                    {
                      route: '/sebi-regulations',
                      title: '02 // SEBI Algorithmic Trading Regulations',
                      desc: 'Mandatory NSE/BSE Unique Algo ID tagging, Static IP whitelisting, <10:1 OTR throttles, and non-RIA software demarcation.'
                    },
                    {
                      route: '/terms-of-service',
                      title: '03 // Terms of Service & Software License',
                      desc: 'Full intellectual property retention for your /studio/[strategyId] code, non-custodial API routing, and uptime SLA.'
                    },
                    {
                      route: '/privacy-policy',
                      title: '04 // Privacy Policy (DPDP Act & Zero-Knowledge)',
                      desc: 'AES-256-GCM hardware vault for broker API keys and zero cloud storage of proprietary alpha weights.'
                    }
                  ].map((doc) => (
                    <Tilt3DCard
                      key={doc.route}
                      onClick={() => navigateTo(doc.route)}
                      className="p-6 cursor-pointer flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <span className="font-mono text-xs text-[#00F0FF]">{doc.route}</span>
                        <h3 className="text-xl font-semibold text-[#FAFAFC]">{doc.title}</h3>
                        <p className="text-xs text-[#8E929F] leading-relaxed">{doc.desc}</p>
                      </div>
                      <div className="text-xs font-mono text-[#FAFAFC] flex items-center justify-between pt-3 border-t border-white/[0.06]">
                        <span>Open Regulatory Specification</span>
                        <ArrowUpRight className="w-4 h-4 text-[#00F0FF]" />
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 13: /risk-disclosure — RISK DISCLOSURE & 3D VaR SURFACE
             ----------------------------------------------------------------- */}
          {currentRoute === '/risk-disclosure' && (
            <div>
              {renderFloatingNavbar()}
              {renderLegalSubNav()}
              <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="text-xs font-mono text-[#FF6B2C]">/risk-disclosure // QUANTITATIVE & DERIVATIVES RISK</div>
                    <h1 className="text-3xl font-semibold text-[#FAFAFC]">
                      Derivatives & Algorithmic Risk Disclosure Statement
                    </h1>
                    <p className="text-xs text-[#8E929F] leading-relaxed">
                      Per SEBI & NSE/BSE mandates: 9 out of 10 individual traders in equity Futures and Options Segment incur net losses. Algorithmic execution amplifies tail-risk during illiquid market regimes.
                    </p>
                    <div className="p-4 rounded-2xl bg-[#0F1015] border border-white/[0.08] space-y-2">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#8E929F]">Interactive 3D Tail-Risk Stress Factor</span>
                        <span className="text-[#FF6B2C]">{tailSigma.toFixed(1)} σ Shock</span>
                      </div>
                      <input
                        type="range"
                        min="1.0"
                        max="4.5"
                        step="0.2"
                        value={tailSigma}
                        onChange={(e) => setTailSigma(parseFloat(e.target.value))}
                        className="w-full accent-[#FF6B2C]"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-5 h-[260px] rounded-3xl bg-[#0F1015] border border-white/[0.09] relative overflow-hidden">
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-black/60 font-mono text-[10px] text-[#FF6B2C]">
                      3D FAT-TAIL VaR DISTRIBUTION CURVE
                    </div>
                    <Universal3DCanvas mode={5} interactiveParam={tailSigma} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="p-5 rounded-2xl bg-[#0F1015] border border-white/[0.08] space-y-2">
                    <div className="text-[#FF6B2C] font-semibold">01 // EXECUTION & SLIPPAGE RISK</div>
                    <p className="text-[#8E929F] font-sans">
                      Sub-millisecond order routing does not eliminate exchange queue priority delays or L3 liquidity gaps during macro announcements.
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#0F1015] border border-white/[0.08] space-y-2">
                    <div className="text-[#00F0FF] font-semibold">02 // MODEL OVERFITTING RISK</div>
                    <p className="text-[#8E929F] font-sans">
                      Historical Sharpe ratios simulated inside /studio/[strategyId] do not guarantee future positive expectancy in live market regimes.
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#0F1015] border border-white/[0.08] space-y-2">
                    <div className="text-[#10B981] font-semibold">03 // API & BROKER BRIDGE RISK</div>
                    <p className="text-[#8E929F] font-sans">
                      Broker TOTP token expiry, static IP BGP rerouting, or exchange throttle limits may reject automated hedge orders.
                    </p>
                  </div>
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 14: /sebi-regulations — SEBI ALGORITHMIC COMPLIANCE MATRIX
             ----------------------------------------------------------------- */}
          {currentRoute === '/sebi-regulations' && (
            <div>
              {renderFloatingNavbar()}
              {renderLegalSubNav()}
              <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
                <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0F1015] to-[#0B1512] border border-[#10B981]/30 space-y-3">
                  <div className="text-xs font-mono text-[#10B981]">
                    /sebi-regulations // INDIAN EXCHANGE & SEBI ALGO FRAMEWORK (2025–2026)
                  </div>
                  <h1 className="text-3xl font-semibold text-[#FAFAFC]">
                    SEBI Algorithmic Trading Compliance Architecture
                  </h1>
                  <p className="text-xs text-[#8E929F] max-w-3xl leading-relaxed">
                    Built natively for NSE, BSE, and GIFT City IFSC compliance. Sigma enforces every technical safeguard mandated by SEBI circulars on Algorithmic Trading for Retail and Institutional participants:
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    {
                      code: 'MANDATE 01 // UNIQUE EXCHANGE ALGO ID TAGGING',
                      status: 'ENFORCED IN /deployments',
                      desc: 'Every order packet emitted by a Sigma container is stamped with the exchange-approved Unique Algo ID before transmission to the broker gateway.'
                    },
                    {
                      code: 'MANDATE 02 // STATIC IP WHITELISTING & 2FA TOTP',
                      status: 'ENFORCED IN /auth',
                      desc: 'API keys are cryptographically bound to dedicated whitelisted Static IPs. Daily mandatory 2FA/TOTP session handshakes are required prior to market open (09:15 IST).'
                    },
                    {
                      code: 'MANDATE 03 // ORDER-TO-TRADE RATIO (OTR) GOVERNOR',
                      status: 'ENFORCED IN /citadel',
                      desc: 'Sliding-window hardware counters throttle any strategy container approaching an OTR of 8:1, preventing exchange penalty tiers and runaway order loops.'
                    },
                    {
                      code: 'MANDATE 04 // NO ASSURED RETURNS & RIA/RA DEMARCATION',
                      status: 'ENFORCED IN /marketplace',
                      desc: 'Quant-gt/Sigma is a pure technical infrastructure & compiler tool. No strategy in /marketplace may claim guaranteed returns without verifiable SEBI RIA/RA registration.'
                    }
                  ].map((item, idx) => (
                    <Tilt3DCard key={idx} className="p-6 space-y-3">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-[#00F0FF]">{item.code}</span>
                        <span className="px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981]">{item.status}</span>
                      </div>
                      <p className="text-xs text-[#8E929F] leading-relaxed">{item.desc}</p>
                    </Tilt3DCard>
                  ))}
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 15: /terms-of-service — TERMS OF SERVICE
             ----------------------------------------------------------------- */}
          {currentRoute === '/terms-of-service' && (
            <div>
              {renderFloatingNavbar()}
              {renderLegalSubNav()}
              <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
                <div className="p-8 rounded-3xl bg-[#0F1015] border border-white/[0.09] space-y-6">
                  <div>
                    <div className="text-xs font-mono text-[#00F0FF]">/terms-of-service // EFFECTIVE NOV 2026</div>
                    <h1 className="text-3xl font-semibold text-[#FAFAFC] mt-1">
                      Sigma Terms of Service & Non-Custodial License
                    </h1>
                  </div>

                  <div className="space-y-4 text-xs text-[#8E929F] leading-relaxed">
                    <div className="p-4 rounded-xl bg-[#070709] border border-white/[0.06]">
                      <div className="font-mono text-[#FAFAFC] font-semibold mb-1">
                        1. NON-CUSTODIAL TECHNICAL INFRASTRUCTURE
                      </div>
                      Quant-gt/Sigma provides software containers, 3D visualization viewports, and order-routing bridges. Sigma never holds custody of client funds or securities; all capital remains in your regulated broker account.
                    </div>
                    <div className="p-4 rounded-xl bg-[#070709] border border-white/[0.06]">
                      <div className="font-mono text-[#FAFAFC] font-semibold mb-1">
                        2. INTELLECTUAL PROPERTY OF /studio/[strategyId] CODE
                      </div>
                      You retain 100% ownership and copyright over all proprietary Python/Rust strategy code and tensor weights authored inside your private /studio workspace.
                    </div>
                    <div className="p-4 rounded-xl bg-[#070709] border border-white/[0.06]">
                      <div className="font-mono text-[#FAFAFC] font-semibold mb-1">
                        3. LIMITATION OF LIABILITY & CIRCUIT BREAKERS
                      </div>
                      Users are solely responsible for configuring pre-trade margin limits and monitoring active containers in /deployments and /citadel.
                    </div>
                  </div>
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}

          {/* -----------------------------------------------------------------
              PAGE 16: /privacy-policy — PRIVACY POLICY & ZERO-KNOWLEDGE VAULT
             ----------------------------------------------------------------- */}
          {currentRoute === '/privacy-policy' && (
            <div>
              {renderFloatingNavbar()}
              {renderLegalSubNav()}
              <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
                <div className="p-8 rounded-3xl bg-[#0F1015] border border-white/[0.09] space-y-6">
                  <div>
                    <div className="text-xs font-mono text-[#10B981]">
                      /privacy-policy // DPDP ACT (INDIA) & GDPR ZERO-KNOWLEDGE ARCHITECTURE
                    </div>
                    <h1 className="text-3xl font-semibold text-[#FAFAFC] mt-1">
                      Data Sovereignty & Zero-Knowledge Privacy Policy
                    </h1>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#8E929F]">
                    <div className="p-5 rounded-2xl bg-[#070709] border border-white/[0.06] space-y-2">
                      <div className="font-mono text-[#00F0FF] font-semibold">
                        01 // AES-256-GCM BROKER KEY ENCRYPTION
                      </div>
                      <p>
                        Broker API keys and TOTP seeds are encrypted inside hardware enclaves and never logged in plaintext across any Sigma telemetry stream.
                      </p>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#070709] border border-white/[0.06] space-y-2">
                      <div className="font-mono text-[#10B981] font-semibold">
                        02 // ZERO ALPHA WEIGHT EXTRACTION
                      </div>
                      <p>
                        Your private strategy logic in /studio/[strategyId] executes in isolated single-tenant sandboxes with zero telemetry scraping of signal weights.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {renderMonumentalFooter()}
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          MODAL: FULL BLOG ARTICLE READER (/blog)
         ===================================================================== */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0F1015] border border-white/[0.12] p-6 sm:p-8 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <span className="font-mono text-xs text-[#00F0FF]">{selectedBlog.tag} • {selectedBlog.readTime}</span>
              <button onClick={() => setSelectedBlog(null)} className="p-1 rounded-lg hover:bg-white/10 text-[#8E929F]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-2xl font-semibold text-[#FAFAFC]">{selectedBlog.title}</h2>
            <div className="p-3.5 rounded-xl bg-[#070709] border border-white/[0.08] font-mono text-xs text-[#10B981]">
              {selectedBlog.formula}
            </div>
            <p className="text-sm text-[#8E929F] whitespace-pre-line leading-relaxed">{selectedBlog.content}</p>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedBlog(null)}
                className="px-5 py-2 rounded-xl bg-[#00F0FF] text-[#070709] font-semibold text-xs"
              >
                Close Reader
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: REFERO DESIGN.MD SPECIFICATION
         ===================================================================== */}
      {designMdOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0F1015] border border-white/[0.12] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="font-mono text-xs text-[#00F0FF]">REFERO.DESIGN // SIGMA 16-PAGE DESIGN.md</span>
              <button onClick={() => setDesignMdOpen(false)} className="text-[#8E929F] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#070709] border border-white/[0.07] font-mono text-xs text-[#FAFAFC] overflow-x-auto leading-relaxed">
{`# SIGMA (github.com/Quant-gt/Sigma) — ALL 16 ROUTES
• Repo Workspace : /, /deployments, /marketplace, /studio/[strategyId], /staff-gate, /citadel
• Auth Portal    : /auth (Sign In, Sign Up, Broker API & Static IP)
• Public Pages   : /landing, /blog, /pricing, /live-terminals
• Legal & SEBI   : /legal, /risk-disclosure, /sebi-regulations, /terms-of-service, /privacy-policy
• 7 Design Tools : Scrolltide 3D, Navbar.gallery, Supahero, 3dicons, Refero, CTA.gallery, Footer.design`}
            </pre>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: UNIVERSAL 16-ROUTE COMMAND PALETTE (⌘K)
         ===================================================================== */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-16 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-[#0F1015] border border-white/[0.12] overflow-hidden shadow-2xl">
            <div className="p-3.5 border-b border-white/[0.08] flex items-center justify-between font-mono text-xs text-[#8E929F]">
              <span className="flex items-center gap-2 text-[#00F0FF]">
                <Command className="w-4 h-4" /> SIGMA 16-ROUTE SWITCHER
              </span>
              <button onClick={() => setCmdOpen(false)}>ESC</button>
            </div>
            <div className="p-2 max-h-[65vh] overflow-y-auto space-y-1 text-xs">
              {ALL_ROUTES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    navigateTo(r.id);
                    setCmdOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left hover:bg-white/[0.07] flex items-center justify-between"
                >
                  <div>
                    <span className="font-mono text-[#00F0FF] mr-2">{r.label}</span>
                    <span className="text-[#8E929F] text-[11px]">{r.desc}</span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#FAFAFC]">
                    {r.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}