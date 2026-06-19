import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SidebarNav, MobileNav } from "./components/Sidebar";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Budget Tracker",
  description: "Personal budgeting app",
};

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
        style={{ background: "var(--accent)" }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 9V6M6 9V3M10 9V5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Budget
      </span>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        {/* Desktop sidebar */}
        <aside
          className="hidden lg:flex fixed inset-y-0 left-0 w-[220px] flex-col z-30"
          style={{
            background: "var(--surface)",
            borderRight: "1px solid var(--border)",
          }}
        >
          <div
            className="px-5 h-14 flex items-center shrink-0"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            <Logo />
          </div>

          <SidebarNav />

          <div
            className="px-5 py-4 shrink-0"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Personal Finance
            </p>
          </div>
        </aside>

        {/* Mobile top bar */}
        <header
          className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14"
          style={{
            background: "var(--surface)",
            borderBottom: "1px solid var(--border)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Logo />
          <MobileNav />
        </header>

        {/* Page content */}
        <div className="lg:pl-[220px] min-h-screen">
          <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
