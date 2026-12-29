"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, Terminal, ArrowRight } from "lucide-react";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

export default function CitadelLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("shekhar@sigmaspire.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/citadel/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staff_email: email,
          password,
        }),
      });
      if (!res.ok) {
        const rawText = await res.text();
        let detail = "Authentication Rejected";
        try {
          const parsed = JSON.parse(rawText);
          detail = parsed.detail || detail;
        } catch {
          detail = rawText.includes("Internal Server Error")
            ? "Backend API (port 8000) is offline or returned 500. Ensure FastAPI is running."
            : rawText || detail;
        }
        throw new Error(detail);
      }
      const data = await res.json();
      sessionStorage.setItem("citadel_token", data.token);
      router.push("/citadel");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Access Denied");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-slate-900/95 p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <SigmaSpireLogo variant="full" size="sm" glow={false} />
          <div className="flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-2.5 py-1 border border-rose-500/30">
            <Terminal className="h-3.5 w-3.5 text-rose-400" />
            <span className="text-[11px] font-mono font-bold text-rose-300">CITADEL</span>
          </div>
        </div>

        <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 text-[11px] text-slate-300 font-mono flex items-center justify-between">
          <span>
            <span className="text-emerald-400">●</span> Restricted Founder &amp; Ops Portal
          </span>
          <Lock className="h-3.5 w-3.5 text-slate-400" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase text-slate-300 block mb-1">
              Citadel Identity
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-300 block mb-1">
              Master Citadel Passphrase
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Master Citadel Passphrase"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200 flex items-center gap-2"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition shadow-lg shadow-rose-600/25 disabled:opacity-50"
          >
            {loading ? "Unlocking Citadel..." : "Unlock Citadel"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
