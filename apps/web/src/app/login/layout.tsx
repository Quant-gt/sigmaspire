import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In or Create Account",
  description:
    "Sign in to SigmaSpire or start a free paper trading sandbox to build, test, and execute algorithmic strategies.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
