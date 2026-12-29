import type { Metadata } from "next";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ConsentAnalytics } from "@/components/ui/ConsentAnalytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sigmaspire.com"),
  title: {
    default: "SigmaSpire | Institutional Algorithmic Trading",
    template: "%s | SigmaSpire",
  },
  description:
    "Institutional algorithmic trading workspace, 3D volatility intelligence, pre-trade risk-budget gates, and SEBI-compliant strategy marketplace.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "SigmaSpire",
    title: "SigmaSpire | Institutional Algorithmic Trading",
    description:
      "Design, backtest, and route algorithmic strategies with pre-trade risk gates and 3D volatility intelligence.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SigmaSpire Institutional Algorithmic Trading Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SigmaSpire | Institutional Algorithmic Trading",
    description:
      "Design, backtest, and route algorithmic strategies with pre-trade risk gates and 3D volatility intelligence.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-slate-950 text-slate-100" suppressHydrationWarning>
        {children}
        <CookieBanner />
        <ConsentAnalytics />
      </body>
    </html>
  );
}
