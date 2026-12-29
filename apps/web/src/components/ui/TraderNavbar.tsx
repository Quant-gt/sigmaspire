"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SigmaSpireLogo } from "@/components/ui/SigmaSpireLogo";

const PRIMARY_TABS = [
  { href: "/command-center", label: "1. Overview", match: "/command-center" },
  { href: "/studio/demo-vwap", label: "2. Build", match: "/studio" },
  { href: "/deployments", label: "3. Live & Risk", match: "/deployments" },
];

export function TraderNavbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center group">
            <SigmaSpireLogo variant="full" size="sm" glow={false} />
          </Link>

          <nav aria-label="Core trader workflow" className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
            {PRIMARY_TABS.map((tab) => {
              const active = pathname === tab.match || pathname.startsWith(`${tab.match}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-emerald-500 text-slate-950 font-bold"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/marketplace"
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              pathname.startsWith("/marketplace")
                ? "bg-slate-800 text-cyan-400 border border-slate-700"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            Templates
          </Link>
          <Link
            href="/options-lab"
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              pathname.startsWith("/options-lab")
                ? "bg-slate-800 text-cyan-400 border border-slate-700"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            Options Lab
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 font-medium text-slate-200 transition-colors"
          >
            Account
          </Link>
        </div>
      </div>
    </header>
  );
}
