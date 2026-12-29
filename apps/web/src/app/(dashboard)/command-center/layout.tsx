import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Command Center",
  description:
    "Live portfolio risk telemetry, active strategy containers, and emergency global flatten controls.",
};

export default function CommandCenterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
