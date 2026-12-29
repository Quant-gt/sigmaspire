"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CONSENT_STORAGE_KEY = "sigmaspire_cookie_consent";

export type CookieConsentStatus = "accepted" | "declined";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice: CookieConsentStatus) => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      window.dispatchEvent(
        new CustomEvent("sigmaspire:cookie-consent", { detail: { status: choice } })
      );
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          We use essential cookies for security and optional analytics cookies to improve
          SigmaSpire. Read our{" "}
          <Link href="/privacy" className="text-cyan-400 hover:text-cyan-300 underline font-medium">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-100 transition"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
