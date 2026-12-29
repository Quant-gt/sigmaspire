import type { Metadata } from "next";
import Link from "next/link";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

export const metadata: Metadata = {
  title: "Terms of Service | SigmaSpire",
  description:
    "Terms governing access to SigmaSpire quantitative research, strategy studio, risk-budget gates, and execution infrastructure.",
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-16">
      <div className="mx-auto max-w-3xl space-y-10">
        <header className="space-y-4 border-b border-slate-800 pb-8">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <Link href="/" className="flex items-center">
              <SigmaSpireLogo variant="full" size="sm" glow={false} />
            </Link>
            <span>Effective: December 1, 2026</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Terms of Service
          </h1>
          <p className="text-slate-300 leading-relaxed">
            By accessing or using SigmaSpire, you agree to these terms covering software
            infrastructure, risk disclosures, and acceptable use.
          </p>
        </header>

        <article className="space-y-8 text-slate-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">1. Software Infrastructure Only</h2>
            <p>
              SigmaSpire provides quantitative research tools, backtesting engines, and
              non-custodial broker execution routing. Unless explicitly stated under a separate
              regulated Research Analyst (RA) engagement, platform tools do not constitute
              personalized investment advice or guaranteed returns.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">2. Trading Risk &amp; Responsibility</h2>
            <p>
              Algorithmic trading in equities, futures, and options carries substantial risk of
              loss. You remain solely responsible for configuring position limits, stop-losses,
              broker credentials, and verifying live orders routed through your linked brokerage
              account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">3. Acceptable Use &amp; Security</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Do not attempt to bypass risk gates, rate limits, or staff access controls.</li>
              <li>Do not redistribute marketplace strategies or scraped data without license.</li>
              <li>Keep your account credentials and two-factor authentication tokens secure.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-white">4. Billing, Availability &amp; Contact</h2>
            <p>
              Subscription tiers, usage quotas, and cancellation terms are displayed prior to
              checkout. For legal or compliance inquiries, email{" "}
              <a
                href="mailto:legal@sigmaspire.com"
                className="text-cyan-400 hover:text-cyan-300 underline"
              >
                legal@sigmaspire.com
              </a>
              .
            </p>
          </section>
        </article>

        <footer className="border-t border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
          <Link href="/privacy" className="text-cyan-400 hover:text-cyan-300 font-medium">
            ← Read Privacy Policy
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
