import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Strategy Studio",
  description:
    "Visual DAG strategy builder, AI copilot prompt compiler, and deterministic backtest runner.",
};

export default function StrategyStudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
