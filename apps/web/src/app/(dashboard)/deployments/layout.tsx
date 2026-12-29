import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Deployments",
  description:
    "Manage paper and live algorithmic strategy containers, capital allocation limits, and execution logs.",
};

export default function DeploymentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
