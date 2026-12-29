"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

export default function TraderLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        const raw = await res.text();
        let detail = "Authentication failed.";
        try {
          detail = JSON.parse(raw).detail || detail;
        } catch {
          if (raw.includes("Internal Server Error")) {
            detail = "Backend API (port 8000) is offline. Please start FastAPI.";
          }
        }
        throw new Error(detail);
      }

      router.push("/command-center");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaperSandbox = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/sandbox", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Unable to initialize Paper Sandbox session.");
      }
      router.push("/command-center");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sandbox unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between px-6 py-10">
      <div className="mx-auto w-full max-w-md my-auto space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <SigmaSpireLogo variant="full" size="md" glow={false} />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl space-y-6">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-lg py-2 transition ${
                mode === "signup"
                  ? "bg-emerald-500 text-slate-950 font-bold"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`rounded-lg py-2 transition ${
                mode === "signin"
                  ? "bg-emerald-500 text-slate-950 font-bold"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Sign In
            </button>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-bold text-white">
              {mode === "signup" ? "Start trading in 4 simple steps" : "Welcome back"}
            </h1>
            <p className="text-xs text-slate-400">
              {mode === "signup"
                ? "Sign up → Connect Broker → Pick Strategy → Execute safely."
                : "Sign in to manage your strategies and live risk limits."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-sm font-bold text-slate-950 transition disabled:opacity-50"
            >
              {loading
                ? "Opening Console..."
                : mode === "signup"
                ? "Create Free Account"
                : "Sign In to Console"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-800" />
            <span className="mx-3 text-[11px] text-slate-500">or try risk-free</span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handlePaperSandbox}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-semibold text-slate-100 transition disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Continue with Free Paper Sandbox (No Broker Needed)
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="text-cyan-400 hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-cyan-400 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Non-custodial • Your funds stay in your broker account</span>
        </div>
      </div>
    </main>
  );
}
