"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

const CONSENT_STORAGE_KEY = "sigmaspire_cookie_consent";
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const ANALYTICS_ENDPOINT = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;

export function ConsentAnalytics() {
  const pathname = usePathname();
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    try {
      setConsented(window.localStorage.getItem(CONSENT_STORAGE_KEY) === "accepted");
    } catch {
      setConsented(false);
    }

    const onConsentChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ status?: string }>;
      setConsented(customEvent.detail?.status === "accepted");
    };

    window.addEventListener("sigmaspire:cookie-consent", onConsentChange);
    return () => window.removeEventListener("sigmaspire:cookie-consent", onConsentChange);
  }, []);

  useEffect(() => {
    if (!consented) return;

    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      plausible?: (event: string, opts?: Record<string, unknown>) => void;
    };

    if (GA_MEASUREMENT_ID && typeof w.gtag === "function") {
      w.gtag("config", GA_MEASUREMENT_ID, { page_path: pathname });
    }

    if (PLAUSIBLE_DOMAIN && typeof w.plausible === "function") {
      w.plausible("pageview");
    }

    if (ANALYTICS_ENDPOINT) {
      const payload = JSON.stringify({
        event: "pageview",
        path: pathname,
        ts: new Date().toISOString(),
      });
      if (typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(ANALYTICS_ENDPOINT, payload);
      }
    }
  }, [consented, pathname]);

  if (!consented) {
    return null;
  }

  return (
    <>
      {PLAUSIBLE_DOMAIN && (
        <Script
          defer
          data-domain={PLAUSIBLE_DOMAIN}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      )}
      {GA_MEASUREMENT_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="sigmaspire-ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });`}
          </Script>
        </>
      )}
    </>
  );
}
