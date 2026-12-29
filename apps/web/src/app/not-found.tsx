import Link from "next/link";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-6 py-20">
      <div className="max-w-lg w-full rounded-2xl border border-slate-800 bg-slate-900/90 p-8 text-center space-y-6 shadow-2xl">
        <div className="flex justify-center">
          <SigmaSpireLogo variant="full" size="sm" glow={false} />
        </div>
        <div className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-400">
          404 // PAGE NOT FOUND
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          This route isn&apos;t on the order book
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          The page you requested may have moved, expired, or been restricted. Return to the main
          terminal or jump straight into the 3D Quantitative Workspace.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-100 transition"
          >
            ← Back to Home
          </Link>
          <Link
            href="/workspace"
            className="w-full sm:w-auto rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition"
          >
            Open Quant Workspace
          </Link>
        </div>
      </div>
    </main>
  );
}
