import type { Metadata } from "next";
import Link from "next/link";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

export const metadata: Metadata = {
  title: "Privacy Policy | SigmaSpire",
  description:
    "How SigmaSpire collects, encrypts, and protects account telemetry, broker API credentials, and quantitative research data.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-16">
      <div className="mx-auto max-w-3xl space-y-10">
        <header className="space-y-4 border-b border-slate-800 pb-8">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <Link href="/" className="flex items-center">
              <SigmaSpireLogo variant="full" size="sm" glow={false} />
            </Link>
            <span>Last updated: December 1, 2026</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Privacy Policy
          </h1>
          <p className="text-slate-300 leading-relaxed">
            SigmaSpire builds institutional-grade algorithmic trading infrastructure. We collect
            only the data needed to run your research workspace, route authorized orders, and
            maintain regulatory audit logs.
          </p>
        </header>

        <article className="space-y-8 text-slate-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">1. What We Collect</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-slate-100">Account &amp; Identity:</strong> Name, email
                address, and KYC verification metadata required for creator onboarding and
                compliance checks.
              </li>
              <li>
                <strong className="text-slate-100">Broker Connections:</strong> OAuth tokens and
                encrypted broker session keys stored server-side only. API secrets are never
                exposed to browser client code.
              </li>
              <li>
                <strong className="text-slate-100">Execution &amp; Risk Logs:</strong> Strategy
                parameters, order-router timestamps, and risk-gate audit trails retained for
                tamper-evident reconciliation.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">2. How We Use Your Data</h2>
            <p>
              We use your data strictly to authenticate sessions, run backtests, enforce
              pre-trade risk limits, and prevent unauthorized access. SigmaSpire does not sell
              personal data, strategy logic, or order-flow telemetry to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">3. Cookies &amp; Local Storage</h2>
            <p>
              We use essential session cookies for authentication and security. Optional
              analytics preferences are controlled by the consent banner and stored locally in your
              browser; you can decline non-essential cookies at any time without losing core
              platform access.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">4. Security &amp; Retention</h2>
            <p>
              All traffic is encrypted in transit via HTTPS/TLS with HSTS enabled. Sensitive
              credentials are encrypted at rest on backend servers. You may request account export
              or deletion (subject to statutory financial record-keeping obligations) by contacting{" "}
              <a
                href="mailto:privacy@sigmaspire.com"
                className="text-cyan-400 hover:text-cyan-300 underline"
              >
                privacy@sigmaspire.com
              </a>
              .
            </p>
          </section>
        </article>

        <footer className="border-t border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
          <Link href="/terms" className="text-cyan-400 hover:text-cyan-300 font-medium">
            Read Terms of Service →
          </Link>
          <Link
            href="/workspace"
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition"
          >
            Open Quant Workspace
          </Link>
        </footer>
      </div>
    </main>
  );
}
