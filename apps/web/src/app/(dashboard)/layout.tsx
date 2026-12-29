import { TraderNavbar } from "@/components/ui/TraderNavbar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <TraderNavbar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
