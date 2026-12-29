import React, { useState } from "react";
import {
  ShieldCheck,
  Terminal,
  Cpu,
  Lock,
  Play,
  Square,
  AlertTriangle,
  Sparkles,
  Briefcase,
  GitFork,
  CheckCircle2,
  ArrowRight,
  Server,
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldAlert,
  Info,
} from "lucide-react";

/**
 * PRODUCTION SECURITY NOTE (Item 14):
 * Hiding the Citadel tab in client-side React state is for prototype demonstration ONLY
 * and is NOT a security boundary. Production MUST use a separate build/deployment
 * (e.g. isolated subdomain + VPN/IP allowlist), server-side RBAC/session verification,
 * and MUST NOT ship Citadel prompts, admin endpoints, or internal R&D code in the public bundle.
 */

type ViewId = "landing" | "user" | "creator" | "marketplace" | "citadel";
type UserRole = "PUBLIC_USER" | "STAFF_ADMIN";
type RaVerificationState = "Unverified" | "Under Review" | "Verified";
type LogicDisclosure = "WHITE_BOX" | "BLACK_BOX";

interface Listing {
  id: string;
  title: string;
  provider: string;
  disclosure: LogicDisclosure;
  raRegNo?: string;
  researchReportId?: string;
  exchangeEmpaneled: boolean;
  algoId?: string;
  astHash: string;
  logicSummary: string;
  monthlyFeeInr: number;
  creatorSharePct: number;
  estBrokeragePerOrderInr: number;
}

interface AuditEntry {
  id: string;
  ts: string;
  actor: UserRole;
  action: string;
  detail: string;
}

// Deterministic non-cryptographic content hash for prototype deduplication (Item 7)
function computeContentHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).slice(0, 16);
}

const INITIAL_LISTINGS: Listing[] = [
  {
    id: "demo-strat-01",
    title: "Demo Index VWAP + SuperTrend Pullback",
    provider: "Demo Quant Desk A",
    disclosure: "WHITE_BOX",
    exchangeEmpaneled: true,
    algoId: "EXCH-ALGO-DEMO-101",
    astHash: computeContentHash("Demo Index VWAP + SuperTrend Pullback|WHITE_BOX|NIFTY|5m"),
    logicSummary: "UNIVERSE(NIFTY, 5m) -> SUPERTREND(10,3) > VWAP -> BUY ATM CE (25% SL)",
    monthlyFeeInr: 0,
    creatorSharePct: 0,
    estBrokeragePerOrderInr: 20,
  },
  {
    id: "demo-strat-02",
    title: "Demo Vol-Carry Intraday Iron Condor",
    provider: "Demo Advisory Research (Sample)",
    disclosure: "BLACK_BOX",
    raRegNo: "DEMO-RA-0001",
    researchReportId: "RPT-DEMO-2026-04",
    exchangeEmpaneled: true,
    algoId: "EXCH-ALGO-DEMO-204",
    astHash: computeContentHash("Demo Vol-Carry Intraday Iron Condor|BLACK_BOX|NIFTY|CONDOR"),
    logicSummary: "Encrypted black-box execution (research report RPT-DEMO-2026-04 on file)",
    monthlyFeeInr: 2499,
    creatorSharePct: 85,
    estBrokeragePerOrderInr: 40,
  },
];

const CITADEL_PROMPTS = [
  "9:20 AM Nifty Short Straddle (ATM CE & PE) with 25% SL, trail SL to cost when one leg hits SL",
  "Buy BankNifty ATM CE when 5m EMA(9) crosses above VWAP and RSI(14) > 60, 20% SL, 40% Target",
  "Expiry Day Iron Condor: Sell 100-pt OTM CE/PE & Buy 250-pt OTM hedges when IV Rank > 50",
];

// Preserved SigmaSpire Brand Logo (Do not alter logo geometry)
function SigmaSpireLogo() {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg width="34" height="34" viewBox="0 0 160 160" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ssCopper" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C85A32" />
            <stop offset="50%" stopColor="#E07A5F" />
            <stop offset="100%" stopColor="#F29E4C" />
          </linearGradient>
          <linearGradient id="ssPlasma" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C8FF8" />
            <stop offset="100%" stopColor="#5E72E4" />
          </linearGradient>
        </defs>
        <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" stroke="url(#ssPlasma)" strokeWidth="2.5" />
        <polygon points="78,8 100,138 78,122" fill="url(#ssCopper)" />
        <polygon points="78,8 56,138 78,122" fill="url(#ssPlasma)" opacity="0.92" />
        <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" fill="#F4F1EA" />
        <circle cx="78" cy="8" r="4.5" fill="#F29E4C" />
      </svg>
      <div className="flex items-baseline font-black tracking-tight text-[#F4F1EA] text-lg leading-none">
        <span>SIGMA</span>
        <span className="bg-gradient-to-tr from-[#C85A32] via-[#E07A5F] to-[#F29E4C] bg-clip-text text-transparent ml-0.5">
          SPIRE
        </span>
      </div>
    </div>
  );
}

export default function SigmaSpireTechnicalBundle() {
  const [view, setView] = useState<ViewId>("landing");
  const [role, setRole] = useState<UserRole>("PUBLIC_USER");
  const [showDevDetails, setShowDevDetails] = useState(false);

  // Shared listings & selected strategy
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [selectedStrategy, setSelectedStrategy] = useState<Listing>(INITIAL_LISTINGS[0]);
  const [pendingDeployListing, setPendingDeployListing] = useState<Listing | null>(null);

  // Shared Master Freeze (Item 2) & Audit Log (Item 15)
  const [masterFrozen, setMasterFrozen] = useState(false);
  const [freezeConfirmModal, setFreezeConfirmModal] = useState<"FREEZE" | "UNFREEZE" | null>(null);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    {
      id: "aud-1",
      ts: "08:45:00",
      actor: "STAFF_ADMIN",
      action: "SYSTEM_INIT",
      detail: "Prototype initialized with simulated data.",
    },
  ]);

  const logAudit = (action: string, detail: string, actor: UserRole = role) => {
    setAuditLog((prev) => [
      {
        id: `aud-${Date.now()}-${prev.length}`,
        ts: new Date().toLocaleTimeString(),
        actor,
        action,
        detail,
      },
      ...prev,
    ]);
  };

  // User Workspace State (Items 1, 3, 4, 5, 18, 19, 24, 25)
  const [capitalInput, setCapitalInput] = useState("500000");
  const [lossCapInput, setLossCapInput] = useState("5000");
  const [inputError, setInputError] = useState<string | null>(null);
  const [execMode, setExecMode] = useState<"PAPER" | "LIVE">("PAPER");
  const [execState, setExecState] = useState<"IDLE" | "RUNNING" | "STOPPED" | "HALTED_FAILSAFE">("IDLE");
  const [simulatedPnl, setSimulatedPnl] = useState(0);
  const [brokerConnected, setBrokerConnected] = useState(true);
  const [broker2faValid, setBroker2faValid] = useState(true);
  const [clientStaticIp, setClientStaticIp] = useState("203.0.113.42");
  const [liveConfirmOpen, setLiveConfirmOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetPhrase, setResetPhrase] = useState("");
  const [resetReason, setResetReason] = useState("");

  // Creator Workspace State (Items 6, 7, 8, 9, 10, 11, 23)
  const [creatorTitle, setCreatorTitle] = useState("Demo 5m SuperTrend Pullback");
  const [creatorLogic, setCreatorLogic] = useState("UNIVERSE(NIFTY, 5m) -> SUPERTREND(10,3) > VWAP -> BUY ATM CE (25% SL)");
  const [creatorDisclosure, setCreatorDisclosure] = useState<LogicDisclosure>("WHITE_BOX");
  const [raNumber, setRaNumber] = useState("");
  const [raState, setRaState] = useState<RaVerificationState>("Unverified");
  const [researchReportId, setResearchReportId] = useState("");
  const [exchangeEmpaneled, setExchangeEmpaneled] = useState(false);
  const [strategyRegistered, setStrategyRegistered] = useState(false);
  const [exchangeAlgoId, setExchangeAlgoId] = useState("");
  const [backtestPass, setBacktestPass] = useState(false);
  const [backtestLoading, setBacktestLoading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Citadel State (Items 13, 15, 26)
  const [citadelPromptResult, setCitadelPromptResult] = useState<string | null>(null);
  const [cfoPrice, setCfoPrice] = useState("2499");
  const [cfoComputeCost, setCfoComputeCost] = useState("340");
  const [cfoPgFeePct, setCfoPgFeePct] = useState("2.5");
  const [cfoFixedBurn, setCfoFixedBurn] = useState("450000");

  const currentAstHash = computeContentHash(`${creatorTitle}|${creatorLogic}|${creatorDisclosure}`);

  // Validation helper (Item 5)
  const validateUserInputs = (): { ok: boolean; cap: number; loss: number } => {
    const cap = Number(capitalInput);
    const loss = Number(lossCapInput);
    if (!capitalInput.trim() || !Number.isFinite(cap) || cap <= 0) {
      setInputError("Trading capital must be greater than ₹0.");
      return { ok: false, cap: 0, loss: 0 };
    }
    if (!lossCapInput.trim() || !Number.isFinite(loss) || loss <= 0) {
      setInputError("Max daily loss cap must be greater than ₹0.");
      return { ok: false, cap: 0, loss: 0 };
    }
    if (loss > cap) {
      setInputError("Max daily loss cap cannot exceed total trading capital.");
      return { ok: false, cap: 0, loss: 0 };
    }
    setInputError(null);
    return { ok: true, cap, loss };
  };

  // Start / Execute handler (Items 1, 2, 4, 5, 25)
  const handleExecuteClick = () => {
    if (masterFrozen) {
      setInputError("Blocked: Master Freeze is active across all deployments.");
      return;
    }
    if (execState === "HALTED_FAILSAFE") {
      setInputError("Blocked: Kill switch is latched. Complete an explicit Reset first.");
      return;
    }
    if (!selectedStrategy.algoId) {
      setInputError("Blocked: Selected strategy lacks an Exchange-issued Algo ID.");
      return;
    }
    const v = validateUserInputs();
    if (!v.ok) return;

    if (execMode === "LIVE") {
      setLiveConfirmOpen(true);
      return;
    }
    setExecState("RUNNING");
    logAudit("START_PAPER", `Started ${selectedStrategy.id} in PAPER mode (Loss cap ₹${v.loss})`);
  };

  const confirmLiveExecution = () => {
    if (!brokerConnected || !broker2faValid || !clientStaticIp.trim()) {
      setInputError("Live execution requires connected broker, valid 2FA, and client static IP.");
      setLiveConfirmOpen(false);
      return;
    }
    setLiveConfirmOpen(false);
    setExecState("RUNNING");
    logAudit("START_LIVE", `Started ${selectedStrategy.id} in LIVE mode via client IP ${clientStaticIp}`);
  };

  // Stop (no new entries) vs Kill (cancel open orders & latch halt) (Items 1, 25)
  const handleStopNewEntries = () => {
    if (execState !== "RUNNING") return;
    setExecState("STOPPED");
    logAudit("STOP_NEW_ENTRIES", "Paused new signal entries; existing open positions remain monitored.");
  };

  const handleKillSwitch = (reason: string) => {
    setExecState("HALTED_FAILSAFE");
    logAudit("KILL_SWITCH_LATCHED", reason);
  };

  const handleSimulateLoss = (amount: number) => {
    const v = validateUserInputs();
    if (!v.ok) return;
    const nextPnl = simulatedPnl - amount;
    setSimulatedPnl(nextPnl);
    if (nextPnl <= -v.loss && execState === "RUNNING") {
      handleKillSwitch(`Simulated daily loss (₹${Math.abs(nextPnl)}) reached cap (₹${v.loss}).`);
    }
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPhrase.trim().toUpperCase() !== "RESET" || resetReason.trim().length < 5) return;
    setExecState("IDLE");
    setSimulatedPnl(0);
    setResetModalOpen(false);
    logAudit("KILL_SWITCH_RESET", `Reason: ${resetReason.trim()}`);
    setResetPhrase("");
    setResetReason("");
  };

  // Strategy selection reset (Item 24)
  const selectStrategyForUser = (item: Listing) => {
    setSelectedStrategy(item);
    setExecState("IDLE");
    setExecMode("PAPER");
    setSimulatedPnl(0);
    setPendingDeployListing(null);
    setView("user");
  };

  // Creator logic edits invalidate backtest & registration (Items 6, 8)
  const handleCreatorEdit = (field: "title" | "logic" | "disclosure", value: string) => {
    if (field === "title") setCreatorTitle(value);
    if (field === "logic") setCreatorLogic(value);
    if (field === "disclosure") setCreatorDisclosure(value as LogicDisclosure);
    setBacktestPass(false);
    setStrategyRegistered(false);
    setExchangeAlgoId("");
    setPublishFeedback(null);
  };

  const handleRunBacktest = () => {
    setBacktestLoading(true);
    setPublishFeedback(null);
    setTimeout(() => {
      setBacktestPass(true);
      setBacktestLoading(false);
    }, 250);
  };

  const handlePublish = () => {
    if (isPublishing) return;
    if (!backtestPass) {
      setPublishFeedback({ ok: false, msg: "Run a passing backtest on the current version before publishing." });
      return;
    }
    if (listings.some((l) => l.astHash === currentAstHash)) {
      setPublishFeedback({ ok: false, msg: `Duplicate blocked: Strategy hash ${currentAstHash} is already listed.` });
      return;
    }
    if (creatorDisclosure === "BLACK_BOX") {
      if (raState !== "Verified" || !raNumber.trim() || !researchReportId.trim()) {
        setPublishFeedback({
          ok: false,
          msg: "Black-box publishing requires Verified RA status, RA number, and a research report ID (Pending Legal Review).",
        });
        return;
      }
    }
    if (!exchangeEmpaneled || !strategyRegistered || !exchangeAlgoId.trim()) {
      setPublishFeedback({
        ok: false,
        msg: "Approval chain incomplete: Provider empanelment, strategy registration, and Exchange Algo ID are required.",
      });
      return;
    }

    setIsPublishing(true);
    const newItem: Listing = {
      id: `demo-strat-${listings.length + 1}`,
      title: creatorTitle.trim(),
      provider: "Demo Creator Studio (Unverified Demo)",
      disclosure: creatorDisclosure,
      raRegNo: creatorDisclosure === "BLACK_BOX" ? raNumber.trim() : undefined,
      researchReportId: creatorDisclosure === "BLACK_BOX" ? researchReportId.trim() : undefined,
      exchangeEmpaneled: true,
      algoId: exchangeAlgoId.trim(),
      astHash: currentAstHash,
      logicSummary: creatorDisclosure === "WHITE_BOX" ? creatorLogic : `Encrypted (${researchReportId.trim()})`,
      monthlyFeeInr: creatorDisclosure === "BLACK_BOX" ? 2499 : 0,
      creatorSharePct: creatorDisclosure === "BLACK_BOX" ? 85 : 0,
      estBrokeragePerOrderInr: 20,
    };
    setListings((prev) => [newItem, ...prev]);
    setPublishFeedback({ ok: true, msg: `Published "${newItem.title}" (Hash ${newItem.astHash}) to Marketplace.` });
    setIsPublishing(false);
  };

  // CFO dynamic math (Item 26)
  const priceNum = Number(cfoPrice) || 0;
  const computeNum = Number(cfoComputeCost) || 0;
  const pgPctNum = Number(cfoPgFeePct) || 0;
  const burnNum = Number(cfoFixedBurn) || 0;
  const totalUnitCost = computeNum + (priceNum * pgPctNum) / 100;
  const unitMargin = priceNum - totalUnitCost;
  const marginPct = priceNum > 0 ? ((unitMargin / priceNum) * 100).toFixed(1) : "0.0";
  const breakevenUsers = unitMargin > 0 ? Math.ceil(burnNum / unitMargin) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-x-hidden">
      {/* Persistent Prototype Disclaimer Banner */}
      <div className="bg-amber-950/90 border-b border-amber-500/40 px-4 py-1.5 text-center text-xs font-medium text-amber-200">
        Prototype: simulated data — no real broker orders, backtests, or SEBI registrations are executed here.
      </div>

      {/* Global Master Freeze Banner */}
      {masterFrozen && (
        <div role="alert" className="bg-rose-950 border-b border-rose-500 px-4 py-2 text-center text-xs font-bold text-rose-100">
          MASTER FREEZE ACTIVE: All deployments are halted and new executions are blocked across the platform.
        </div>
      )}

      {/* Top Navigation */}
      <nav className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md px-4 py-3">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SigmaSpireLogo />
            <button
              type="button"
              onClick={() => setShowDevDetails((d) => !d)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 flex items-center gap-1"
            >
              Developer details {showDevDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Simulated Role Switcher (Items 13 & 14) */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 text-[11px]">
              <span className="px-1.5 text-slate-400">Role:</span>
              <button
                type="button"
                onClick={() => {
                  setRole("PUBLIC_USER");
                  if (view === "citadel") setView("landing");
                }}
                className={`rounded px-2 py-1 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                  role === "PUBLIC_USER" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-300"
                }`}
              >
                Public User
              </button>
              <button
                type="button"
                onClick={() => setRole("STAFF_ADMIN")}
                className={`rounded px-2 py-1 font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400 ${
                  role === "STAFF_ADMIN" ? "bg-rose-600 text-white font-bold" : "text-slate-300"
                }`}
              >
                Staff (Sim)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs font-semibold">
              {[
                { id: "landing" as const, label: "Home" },
                { id: "user" as const, label: "Trade Console" },
                { id: "creator" as const, label: "Strategy Builder" },
                { id: "marketplace" as const, label: "Marketplace" },
                ...(role === "STAFF_ADMIN" ? [{ id: "citadel" as const, label: "Citadel (Staff)" }] : []),
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`rounded-lg px-3 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                    view === tab.id
                      ? tab.id === "citadel"
                        ? "bg-rose-600 text-white font-bold"
                        : "bg-emerald-500 text-slate-950 font-bold"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        {/* 1. LANDING PAGE */}
        {view === "landing" && (
          <div className="space-y-8">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-10 text-center space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Non-Custodial Execution • Client-Side Risk Limits
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Systematic Trading. <span className="text-emerald-400">Automated Risk Protection.</span>
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                Rule-based NSE/BSE F&amp;O execution with a hard daily loss cap, client-whitelisted static IP egress,
                and transparent white-box strategy validation.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView("user")}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-xs font-extrabold text-slate-950 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                >
                  Open Paper Sandbox <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("marketplace")}
                  className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-6 py-3 text-xs font-bold text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  Browse Marketplace
                </button>
              </div>
            </section>

            {/* Technical Pipeline Diagram (Item 16) */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-white">Order Execution &amp; Safety Pipeline</h2>
                <span className="text-[11px] font-mono text-slate-400">
                  In-process signal compute benchmark: ~0.42 µs (local Python/Numba loop; excludes broker/exchange network RTT)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs font-mono">
                {[
                  { step: "1. Signal", note: "White-box AST eval", badge: "Compute" },
                  { step: "2. Risk Gate", note: "Daily Loss Cap + Kill Switch", badge: "KILL POINT", danger: true },
                  { step: "3. Order Builder", note: "Master Freeze + MPP Cap", badge: "FREEZE POINT", danger: true },
                  { step: "4. Broker API", note: "Client Static IP + OAuth/2FA", badge: "Client IP" },
                  { step: "5. Exchange", note: "NSE/BSE Algo ID tagged", badge: "Algo ID" },
                ].map((node) => (
                  <div
                    key={node.step}
                    className={`rounded-xl border p-3 space-y-1 ${
                      node.danger ? "border-rose-500/40 bg-rose-950/20" : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <div className="font-bold text-white">{node.step}</div>
                    <div className="text-[11px] text-slate-400">{node.note}</div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        node.danger ? "bg-rose-500/20 text-rose-300" : "bg-cyan-500/15 text-cyan-300"
                      }`}
                    >
                      {node.badge}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Indicator Parity Test Report & Pricing (Items 12, 20) */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
                <span className="font-mono text-xs font-bold text-cyan-400">INDICATOR PARITY TEST REPORT</span>
                <h3 className="text-lg font-bold text-white">Wilder RMA &amp; Session VWAP Verification</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Verified against TradingView exports rather than unverified guarantees:
                </p>
                <ul className="text-xs text-slate-300 space-y-1 font-mono">
                  <li>• Symbols: NIFTY, BANKNIFTY (Weekly F&amp;O Spot/Fut)</li>
                  <li>• Timeframe: 5m candles (09:15 IST VWAP reset)</li>
                  <li>• Tolerance: ±0.01% max indicator drift (Tested: 2026-11-28)</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 space-y-3">
                <span className="font-mono text-xs font-bold text-emerald-400">TRANSPARENT PRICING (NO PROFIT SHARE)</span>
                <div className="text-2xl font-black text-white font-mono">
                  ₹0 Paper Sandbox <span className="text-sm font-normal text-slate-400">|</span> ₹2,499/mo Pro
                </div>
                <p className="text-xs text-slate-300">
                  Marketplace strategies disclose platform fee, creator share (85% for verified providers), and estimated
                  brokerage (₹20/order) prior to deployment.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* 2. USER WORKSPACE (Items 1, 2, 3, 4, 5, 18, 19, 21, 22, 24, 25, 27) */}
        {view === "user" && (
          <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h1 className="text-lg font-extrabold text-white">Trader Execution Console</h1>
                <p className="text-xs text-slate-400">
                  Active Strategy: <strong className="text-cyan-300">{selectedStrategy.title}</strong>{" "}
                  <span className="font-mono text-[11px] text-slate-400">
                    (Algo ID: {selectedStrategy.algoId || "MISSING"})
                  </span>
                </p>
                {showDevDetails && (
                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                    Routes: /command-center → /deployments · API: POST /api/v1/deployments/{selectedStrategy.id}/start
                  </p>
                )}
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-mono font-bold ${
                  execState === "RUNNING"
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : execState === "HALTED_FAILSAFE"
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    : "border-slate-700 bg-slate-900 text-slate-300"
                }`}
              >
                STATUS: {execState}
              </span>
            </header>

            {/* Auth & Client Static IP Separation (Items 18 & 19) */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1">
                <div className="font-bold text-white">1. App Session</div>
                <div className="text-emerald-400 font-mono">HttpOnly Cookie Active (Simulated)</div>
                <p className="text-[11px] text-slate-400">Separates web login from broker credentials.</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1.5">
                <div className="font-bold text-white">2. Broker OAuth &amp; Daily 2FA</div>
                <div className="flex items-center justify-between">
                  <span className={brokerConnected && broker2faValid ? "text-emerald-400 font-mono" : "text-amber-400 font-mono"}>
                    {brokerConnected && broker2faValid ? "OAuth + 2FA Valid" : "2FA Renewal Needed"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBrokerConnected(true);
                      setBroker2faValid((v) => !v);
                    }}
                    className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200"
                  >
                    Toggle 2FA
                  </button>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1.5">
                <label htmlFor="client-static-ip" className="block font-bold text-white">
                  3. Client Broker-Whitelisted IP
                </label>
                <input
                  id="client-static-ip"
                  type="text"
                  value={clientStaticIp}
                  onChange={(e) => setClientStaticIp(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-xs text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </section>

            {/* Execution Controls */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-5">
              {inputError && (
                <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{inputError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label htmlFor="user-capital" className="block text-xs font-semibold text-slate-300 mb-1">
                    Trading Capital (₹)
                  </label>
                  <input
                    id="user-capital"
                    type="number"
                    value={capitalInput}
                    onChange={(e) => setCapitalInput(e.target.value)}
                    disabled={execState === "RUNNING"}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-50"
                  />
                  <span className="text-[10px] font-mono text-cyan-400">
                    Margin Estimate (~₹1.2L/lot): {Math.max(0, Math.floor((Number(capitalInput) || 0) / 120000))} Lots
                  </span>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-1">Execution Mode</span>
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold">
                    <button
                      type="button"
                      disabled={execState === "RUNNING" || execState === "HALTED_FAILSAFE"}
                      onClick={() => setExecMode("PAPER")}
                      className={`rounded-lg py-1.5 disabled:opacity-50 ${
                        execMode === "PAPER" ? "bg-emerald-500 text-slate-950" : "text-slate-300"
                      }`}
                    >
                      PAPER
                    </button>
                    <button
                      type="button"
                      disabled={execState === "RUNNING" || execState === "HALTED_FAILSAFE"}
                      onClick={() => setExecMode("LIVE")}
                      className={`rounded-lg py-1.5 disabled:opacity-50 ${
                        execMode === "LIVE" ? "bg-amber-500 text-slate-950" : "text-slate-300"
                      }`}
                    >
                      LIVE
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="user-loss-cap" className="block text-xs font-semibold text-slate-300 mb-1">
                    Max Daily Loss Cap (₹)
                  </label>
                  <input
                    id="user-loss-cap"
                    type="number"
                    value={lossCapInput}
                    onChange={(e) => setLossCapInput(e.target.value)}
                    disabled={execState === "RUNNING"}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={execState === "RUNNING" || execState === "HALTED_FAILSAFE" || masterFrozen}
                    onClick={handleExecuteClick}
                    className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 py-2.5 px-3 text-xs font-extrabold text-slate-950 flex items-center justify-center gap-1 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  >
                    <Play className="h-3.5 w-3.5" /> Execute
                  </button>
                  <button
                    type="button"
                    disabled={execState !== "RUNNING"}
                    onClick={handleStopNewEntries}
                    title="Stop new entries (existing open positions remain active)"
                    className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-3 py-2.5 text-xs font-bold text-slate-100 flex items-center gap-1"
                  >
                    <Square className="h-3.5 w-3.5" /> Stop
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKillSwitch("Manual emergency kill switch triggered by user.")}
                    title="Cancel open orders and latch halt"
                    className="rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-2.5 text-xs font-extrabold text-white flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" /> Kill
                  </button>
                </div>
              </div>

              {/* Simulated P&L & Reset Controls (Items 1, 3, 25) */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-4">
                  <span>
                    Simulated Daily P&amp;L:{" "}
                    <strong className={simulatedPnl < 0 ? "text-rose-400" : "text-emerald-400"}>
                      ₹{simulatedPnl.toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSimulateLoss(2500)}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1 text-amber-300 font-semibold"
                  >
                    Simulate Loss (-₹2,500)
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Stop = pauses new entries · Kill = cancels open orders &amp; latches halt
                  </span>
                </div>

                {execState === "HALTED_FAILSAFE" && (
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(true)}
                    className="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3.5 py-1.5 font-sans font-bold text-slate-950 flex items-center gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Explicit Reset Required
                  </button>
                )}
              </div>
            </section>
          </div>
        )}

        {/* 3. CREATOR WORKSPACE (Items 6, 7, 8, 9, 10, 11, 22, 27) */}
        {view === "creator" && (
          <div className="space-y-6">
            <header className="border-b border-slate-800 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-lg font-extrabold text-white">Strategy Builder &amp; Provider Gate</h1>
                <span className="rounded bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-mono text-amber-300">
                  Compliance Workflow: Pending Legal Review
                </span>
              </div>
              {showDevDetails && (
                <p className="text-[11px] font-mono text-slate-400 mt-1">
                  Routes: /creators/onboarding + /studio/[strategyId] · Hash: {currentAstHash}
                </p>
              )}
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Strategy Editor & Private Backtest */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
                <h2 className="text-xs font-bold uppercase text-cyan-400 flex items-center gap-2">
                  <Layers className="h-4 w-4" /> Strategy Logic &amp; Private Backtest
                </h2>

                <div>
                  <label htmlFor="creator-title" className="block text-xs text-slate-300 mb-1">
                    Strategy Title
                  </label>
                  <input
                    id="creator-title"
                    value={creatorTitle}
                    onChange={(e) => handleCreatorEdit("title", e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>

                <div>
                  <span className="block text-xs text-slate-300 mb-1">Logic Disclosure Classification</span>
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => handleCreatorEdit("disclosure", "WHITE_BOX")}
                      className={`rounded-lg py-1.5 ${
                        creatorDisclosure === "WHITE_BOX" ? "bg-emerald-500 text-slate-950" : "text-slate-300"
                      }`}
                    >
                      Visible White-Box Logic
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatorEdit("disclosure", "BLACK_BOX")}
                      className={`rounded-lg py-1.5 ${
                        creatorDisclosure === "BLACK_BOX" ? "bg-indigo-500 text-white" : "text-slate-300"
                      }`}
                    >
                      Black-Box (RA Only)
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="creator-logic" className="block text-xs text-slate-300 mb-1">
                    Rule Definition (Editing invalidates backtest &amp; registration)
                  </label>
                  <textarea
                    id="creator-logic"
                    rows={3}
                    value={creatorLogic}
                    onChange={(e) => handleCreatorEdit("logic", e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                  <div className="text-[11px] font-mono text-slate-400 mt-1">Content Hash: {currentAstHash}</div>
                </div>

                <button
                  type="button"
                  disabled={backtestLoading}
                  onClick={handleRunBacktest}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 flex items-center gap-1.5"
                >
                  <Play className="h-3.5 w-3.5" /> {backtestLoading ? "Running..." : "Run Private Backtest"}
                </button>

                {backtestPass ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs font-mono text-emerald-300">
                    Private Creator Result (not shown publicly): Simulated Sample Sharpe 1.82 · Hash {currentAstHash}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
                    No current passing backtest for hash {currentAstHash}.
                  </div>
                )}
              </div>

              {/* Approval Chain & Publish (Items 8, 9, 10) */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
                <h2 className="text-xs font-bold uppercase text-amber-400 flex items-center gap-2">
                  <Lock className="h-4 w-4" /> Exchange &amp; Regulatory Approval Chain (Pending Legal Review)
                </h2>

                {creatorDisclosure === "BLACK_BOX" && (
                  <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                    <div>
                      <label htmlFor="ra-number" className="block text-slate-300 mb-1">
                        Provider SEBI RA Registration (Unverified by default)
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="ra-number"
                          value={raNumber}
                          onChange={(e) => setRaNumber(e.target.value.toUpperCase())}
                          placeholder="Enter RA number (e.g. DEMO-RA-9901)"
                          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white"
                        />
                        <select
                          aria-label="Simulated RA verification state"
                          value={raState}
                          onChange={(e) => setRaState(e.target.value as RaVerificationState)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-amber-300 font-semibold"
                        >
                          <option value="Unverified">Unverified</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Verified">Verified (Sim)</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="research-report" className="block text-slate-300 mb-1">
                        Research Report ID (Required per Black-Box Algo)
                      </label>
                      <input
                        id="research-report"
                        value={researchReportId}
                        onChange={(e) => setResearchReportId(e.target.value.toUpperCase())}
                        placeholder="e.g. RPT-DEMO-2026-09"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exchangeEmpaneled}
                      onChange={(e) => setExchangeEmpaneled(e.target.checked)}
                    />
                    <span>1. Provider Empaneled with Exchange</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={strategyRegistered}
                      onChange={(e) => setStrategyRegistered(e.target.checked)}
                    />
                    <span>2. Strategy Registered for Current Version ({currentAstHash})</span>
                  </label>
                  <div>
                    <label htmlFor="algo-id" className="block text-slate-300 mb-1">
                      3. Exchange-Issued Algo ID (Required to Deploy)
                    </label>
                    <input
                      id="algo-id"
                      value={exchangeAlgoId}
                      onChange={(e) => setExchangeAlgoId(e.target.value.toUpperCase())}
                      placeholder="e.g. EXCH-ALGO-DEMO-305"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-emerald-300"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={handlePublish}
                  className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  {isPublishing ? "Publishing..." : "Publish to Marketplace"}
                </button>

                {publishFeedback && (
                  <div
                    role="alert"
                    className={`rounded-xl border p-3 text-xs font-mono ${
                      publishFeedback.ok
                        ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                        : "border-rose-500/40 bg-rose-950/30 text-rose-200"
                    }`}
                  >
                    {publishFeedback.msg}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. MARKETPLACE (Items 10, 11, 12, 23, 24) */}
        {view === "marketplace" && (
          <div className="space-y-6">
            <header className="border-b border-slate-800 pb-4">
              <h1 className="text-lg font-extrabold text-white">Strategy Marketplace</h1>
              <p className="text-xs text-slate-400">
                Public performance metrics removed for compliance (Pending Legal Review). Verified PaRRVA slot shown below.
              </p>
              {showDevDetails && (
                <p className="text-[11px] font-mono text-slate-400 mt-1">Endpoint: GET /api/v1/marketplace/listings</p>
              )}
            </header>

            {listings.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
                No verified strategies available yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {listings.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className={item.disclosure === "WHITE_BOX" ? "text-emerald-400 font-bold" : "text-indigo-400 font-bold"}>
                        {item.disclosure} {item.raRegNo ? `(${item.raRegNo})` : ""}
                      </span>
                      <span className="text-slate-400">Hash: {item.astHash}</span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-white">{item.title}</h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Provider: {item.provider} · Algo ID: <span className="font-mono text-cyan-300">{item.algoId || "UNASSIGNED"}</span>
                      </p>
                    </div>

                    {/* Disabled PaRRVA slot (Item 11) */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400 flex items-center justify-between">
                      <span>Verified Performance (PaRRVA)</span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400">
                        DISABLED — PENDING LEGAL REVIEW
                      </span>
                    </div>

                    {/* Transparent Charge Summary (Item 12) */}
                    <div className="text-[11px] font-mono text-slate-300 flex flex-wrap gap-3">
                      <span>Sub: {item.monthlyFeeInr === 0 ? "₹0" : `₹${item.monthlyFeeInr}/mo`}</span>
                      <span>Creator Share: {item.creatorSharePct}%</span>
                      <span>Est. Brokerage: ₹{item.estBrokeragePerOrderInr}/order</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.disclosure === "WHITE_BOX" && (
                        <button
                          type="button"
                          onClick={() => {
                            setCreatorTitle(`${item.title} (Fork)`);
                            setCreatorLogic(item.logicSummary);
                            setCreatorDisclosure("WHITE_BOX");
                            setBacktestPass(false);
                            setStrategyRegistered(false);
                            setExchangeAlgoId("");
                            setView("creator");
                          }}
                          className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-100 flex items-center gap-1"
                        >
                          <GitFork className="h-3.5 w-3.5" /> Customize
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!item.algoId}
                        onClick={() => setPendingDeployListing(item)}
                        className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 py-2 text-xs font-extrabold text-slate-950"
                      >
                        {item.algoId ? "Review & Deploy →" : "Missing Algo ID"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. CITADEL (HQ) — Staff Only (Items 2, 13, 14, 15, 26) */}
        {view === "citadel" && (
          role !== "STAFF_ADMIN" ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-10 text-center space-y-3">
              <Lock className="h-8 w-8 text-rose-400 mx-auto" />
              <h1 className="text-lg font-extrabold text-white">403 Access Denied — Citadel Restricted</h1>
              <p className="text-xs text-slate-300">
                Public users cannot access Citadel Ops. Switch Role to Staff (Sim) in the top bar to test internal views.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <Terminal className="h-5 w-5 text-rose-400" />
                  <div>
                    <h1 className="text-lg font-extrabold text-white">Citadel Internal Ops (Staff Role)</h1>
                    <p className="text-xs text-slate-400">
                      Master Freeze • AI Research Prompts • Interactive Unit Economics • Audit Log
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFreezeConfirmModal(masterFrozen ? "UNFREEZE" : "FREEZE")}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
                    masterFrozen ? "bg-emerald-500 text-slate-950" : "bg-rose-600 hover:bg-rose-500 text-white"
                  }`}
                >
                  {masterFrozen ? "Unfreeze All Deployments" : "Master Freeze All"}
                </button>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Citadel-Only AI Prompts */}
                <div className="rounded-2xl border border-emerald-500/30 bg-slate-900 p-5 space-y-3">
                  <h2 className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Internal Research Prompts (Staff Only)
                  </h2>
                  {CITADEL_PROMPTS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const out = JSON.stringify({ role, status: "200 OK (Staff Authorized)", prompt: p }, null, 2);
                        setCitadelPromptResult(out);
                        logAudit("CITADEL_PROMPT_TEST", p.slice(0, 60));
                      }}
                      className="w-full text-left rounded-xl border border-slate-800 bg-slate-950 hover:border-emerald-500/40 p-2.5 text-xs text-slate-300"
                    >
                      “{p}”
                    </button>
                  ))}
                  {citadelPromptResult && (
                    <pre className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto">
                      {citadelPromptResult}
                    </pre>
                  )}
                </div>

                {/* Interactive Unit Economics (Item 26) */}
                <div className="rounded-2xl border border-amber-500/30 bg-slate-900 p-5 space-y-4">
                  <h2 className="text-xs font-bold uppercase text-amber-400 flex items-center gap-2">
                    <Briefcase className="h-4 w-4" /> CFO Unit Economics Simulator (Sample Assumptions)
                  </h2>
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div>
                      <label htmlFor="cfo-price" className="block text-slate-400 mb-1">Price (₹/mo)</label>
                      <input id="cfo-price" type="number" value={cfoPrice} onChange={(e) => setCfoPrice(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label htmlFor="cfo-comp" className="block text-slate-400 mb-1">Compute/User (₹)</label>
                      <input id="cfo-comp" type="number" value={cfoComputeCost} onChange={(e) => setCfoComputeCost(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label htmlFor="cfo-pg" className="block text-slate-400 mb-1">Gateway Fee (%)</label>
                      <input id="cfo-pg" type="number" value={cfoPgFeePct} onChange={(e) => setCfoPgFeePct(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label htmlFor="cfo-burn" className="block text-slate-400 mb-1">Fixed Burn (₹/mo)</label>
                      <input id="cfo-burn" type="number" value={cfoFixedBurn} onChange={(e) => setCfoFixedBurn(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white" />
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs font-mono text-emerald-300">
                    Unit Margin: ₹{unitMargin.toFixed(0)} ({marginPct}%) · Breakeven:{" "}
                    {breakevenUsers ? `${breakevenUsers} active users` : "Unprofitable at current inputs"}
                  </div>
                </div>
              </div>

              {/* Audit Log (Item 15) */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <h2 className="text-xs font-bold uppercase text-white flex items-center gap-2">
                  <Server className="h-4 w-4 text-cyan-400" /> Operations Audit Log
                </h2>
                <div className="space-y-1.5 max-h-44 overflow-y-auto font-mono text-[11px]">
                  {auditLog.map((entry) => (
                    <div key={entry.id} className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-cyan-400">[{entry.ts}] {entry.actor} · {entry.action}</span>
                      <span className="text-slate-300">{entry.detail}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )
        )}
      </main>

      {/* Pre-Deploy Review Modal (Items 12 & 24) */}
      {pendingDeployListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white">Pre-Deploy Review &amp; Charge Disclosure</h2>
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono">
              <div>Strategy: <strong className="text-white">{pendingDeployListing.title}</strong></div>
              <div>Exchange Algo ID: <strong className="text-cyan-300">{pendingDeployListing.algoId}</strong></div>
              <div>Subscription: <strong>{pendingDeployListing.monthlyFeeInr === 0 ? "₹0" : `₹${pendingDeployListing.monthlyFeeInr}/mo`}</strong></div>
              <div>Creator Revenue Share: <strong>{pendingDeployListing.creatorSharePct}%</strong></div>
              <div>Est. Brokerage: <strong>₹{pendingDeployListing.estBrokeragePerOrderInr}/order + statutory taxes</strong></div>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              Loading a strategy resets execution to IDLE &amp; PAPER mode.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPendingDeployListing(null)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => selectStrategyForUser(pendingDeployListing)}
                className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950"
              >
                Continue to Console →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE Execution Confirmation Modal (Item 4) */}
      {liveConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-amber-300">Confirm LIVE Broker Execution</h2>
            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono">
              <div>Strategy: {selectedStrategy.title}</div>
              <div>Margin Estimate: {Math.max(1, Math.floor((Number(capitalInput) || 0) / 120000))} Lots</div>
              <div>Capital: ₹{Number(capitalInput).toLocaleString("en-IN")} · Daily Cap: ₹{Number(lossCapInput).toLocaleString("en-IN")}</div>
              <div>Client Static IP: {clientStaticIp} · 2FA: {broker2faValid ? "VALID" : "MISSING"}</div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setLiveConfirmOpen(false)} className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-200">
                Cancel
              </button>
              <button type="button" onClick={confirmLiveExecution} className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 text-xs font-extrabold text-slate-950">
                Confirm LIVE Execution
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Kill-Switch Reset Modal (Item 1) */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={handleConfirmReset} className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white">Reset Latched Kill Switch</h2>
            <p className="text-xs text-slate-300">Type <strong>RESET</strong> and provide a reason to re-arm trading.</p>
            <input
              type="text"
              required
              placeholder="Type RESET"
              value={resetPhrase}
              onChange={(e) => setResetPhrase(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white"
            />
            <input
              type="text"
              required
              minLength={5}
              placeholder="Reason for resetting halt (min 5 chars)"
              value={resetReason}
              onChange={(e) => setResetReason(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setResetModalOpen(false)} className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-200">
                Cancel
              </button>
              <button type="submit" className="flex-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 py-2 text-xs font-extrabold text-slate-950">
                Confirm Reset
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Master Freeze Confirmation Modal (Item 2) */}
      {freezeConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/40 bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white">
              Confirm {freezeConfirmModal === "FREEZE" ? "Master Freeze" : "Unfreeze"}
            </h2>
            <p className="text-xs text-slate-300">
              {freezeConfirmModal === "FREEZE"
                ? "This will immediately halt all running deployments and block new executions."
                : "This will lift the global freeze and allow deployments to arm again."}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setFreezeConfirmModal(null)} className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-200">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextFrozen = freezeConfirmModal === "FREEZE";
                  setMasterFrozen(nextFrozen);
                  if (nextFrozen) setExecState("HALTED_FAILSAFE");
                  logAudit(nextFrozen ? "MASTER_FREEZE_ON" : "MASTER_FREEZE_OFF", "Triggered from Citadel HQ");
                  setFreezeConfirmModal(null);
                }}
                className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-500 py-2 text-xs font-extrabold text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
