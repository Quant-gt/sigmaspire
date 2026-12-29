import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SigmaSpire HQ",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SigmaSpireHqLayout({ children }: { children: React.ReactNode }) {
  return children;
}
