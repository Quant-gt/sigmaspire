import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Strategy Templates & Marketplace",
  description:
    "Browse open-logic white-box strategy blueprints and SEBI RA verified strategies on SigmaSpire.",
};

export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
