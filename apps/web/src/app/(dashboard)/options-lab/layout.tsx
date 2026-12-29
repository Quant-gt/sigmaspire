import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Options Lab",
  description:
    "Multi-leg options payoff modeling, implied volatility skew analysis, and Greeks sensitivity testing.",
};

export default function OptionsLabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
