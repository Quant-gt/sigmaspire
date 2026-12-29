"use client";

import React, { useEffect, useState } from "react";
import { Bot, Play, RotateCcw, RefreshCw, AlertTriangle, CheckCircle2 } from "lucide-react";

interface AgentStatusEntry {
  description: string;
  enabled: boolean;
  schedule: string;
  circuit_open: boolean;
  consecutive_failures: number;
  last_status: string;
  last_run_at: string | null;
  last_error: string | null;
}

interface PaperOrderEntry {
  idempotency_key: string;
  symbol: string;
  side: string;
  quantity: number;
  lots: number;
  ltp: number;
  mpp_limit_price: number;
  max_risk_inr: number;
  status: string;
  created_at_ist: string;
}

export function AutonomousAgentsPanel() {
  const [loopRunning, setLoopRunning] = useState(false);
  const [deadLetters, setDeadLetters] = useState(0);
  const [agents, setAgents] = useState<Record<string, AgentStatusEntry>>({});
  const [paperOrders, setPaperOrders] = useState<PaperOrderEntry[]>([]);
  const [busyAgent, setBusyAgent] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadState = async () => {
    try {
      const [statusRes, ordersRes] = await Promise.all([
        fetch("/api/v1/agents/status"),
        fetch("/api/v1/agents/paper-orders?limit=5"),
      ]);
      if (statusRes.ok) {
        const data = await statusRes.json();
        setLoopRunning(Boolean(data.loop_running));
        setDeadLetters(Number(data.dead_letter_count || 0));
        setAgents(data.agents || {});
      }
      if (ordersRes.ok) {
        const oData = await ordersRes.json();
        setPaperOrders(oData.orders || []);
      }
    } catch {
      setFeedback("Backend offline — start FastAPI on :8000 to inspect live autonomous agents.");
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  const triggerAgent = async (name: string) => {
    setBusyAgent(name);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/agents/run/${name}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      const data = await res.json();
      setFeedback(`${name}: ${data.status}`);
      await loadState();
    } catch {
      setFeedback(`Failed to trigger ${name}`);
    } finally {
      setBusyAgent(null);
    }
  };

  const resetCircuit = async (name: string) => {
    setBusyAgent(name);
    try {
      await fetch(`/api/v1/agents/reset/${name}`, { method: "POST" });
      setFeedback(`Circuit reset for ${name}`);
      await loadState();
    } finally {
      setBusyAgent(null);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-cyan-500/10 p-2 border border-cyan-500/30">
            <Bot className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Autonomous Agents Control Plane
            </h2>
            <p className="text-[11px] text-slate-400">
              Scheduled Triggers • Persistent Idempotency • Circuit-Breaker Guardrails
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono font-bold border ${
              loopRunning
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                : "bg-slate-800 border-slate-700 text-slate-300"
            }`}
          >
            {loopRunning ? "LOOP ACTIVE" : "LOOP IDLE"}
          </span>
          <span className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 font-mono text-slate-300">
            Dead Letters: {deadLetters}
          </span>
          <button
            onClick={loadState}
            className="flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3.5 py-2 text-xs font-mono text-cyan-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(agents).map(([name, info]) => (
          <div key={name} className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white font-mono truncate">{name}</span>
              {info.circuit_open ? (
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                  <AlertTriangle className="h-3 w-3" /> OPEN
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> {info.last_status}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 min-h-[32px]">{info.description}</p>
            <div className="text-[11px] font-mono text-slate-300 flex justify-between">
              <span>Schedule:</span>
              <span className="text-cyan-300">{info.schedule}</span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => triggerAgent(name)}
                disabled={busyAgent === name}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" /> Run Now
              </button>
              {info.circuit_open && (
                <button
                  onClick={() => resetCircuit(name)}
                  disabled={busyAgent === name}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-600 hover:bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {paperOrders.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2">
          <div className="text-xs font-bold text-slate-200">Recent Autonomous Paper Orders</div>
          <div className="space-y-1 text-[11px] font-mono text-slate-300">
            {paperOrders.map((o) => (
              <div key={o.idempotency_key} className="flex flex-wrap justify-between gap-2 border-b border-slate-900 pb-1">
                <span>{o.side} {o.symbol} × {o.quantity} ({o.lots} lots)</span>
                <span className="text-emerald-400">MPP ₹{o.mpp_limit_price} • {o.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
