"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

function DashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="shrink-0">
      <rect x="1" y="1" width="5.5" height="5.5" rx="1.5" fill="currentColor" />
      <rect x="8.5" y="1" width="5.5" height="5.5" rx="1.5" fill="currentColor" />
      <rect x="1" y="8.5" width="5.5" height="5.5" rx="1.5" fill="currentColor" />
      <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" fill="currentColor" />
    </svg>
  );
}

function UpIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="shrink-0">
      <path d="M7.5 12V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M4 6.5L7.5 3L11 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DownIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="shrink-0">
      <path d="M7.5 3V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M4 8.5L7.5 12L11 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="shrink-0">
      <circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7.5" cy="7.5" r="2.5" fill="currentColor" />
    </svg>
  );
}

const navItems: { href: string; label: string; Icon: React.ComponentType }[] = [
  { href: "/", label: "Dashboard", Icon: DashIcon },
  { href: "/income", label: "Income", Icon: UpIcon },
  { href: "/expenses", label: "Expenses", Icon: DownIcon },
  { href: "/savings", label: "Savings", Icon: TargetIcon },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-3 py-4 space-y-0.5">
      {navItems.map(({ href, label, Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={[
              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150",
              isActive
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]",
            ].join(" ")}
          >
            <span
              className="shrink-0"
              style={{ color: isActive ? "var(--accent)" : "var(--text-muted)" }}
            >
              <Icon />
            </span>
            <span className="flex-1">{label}</span>
            {isActive && (
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: "var(--accent)" }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-0.5">
      {navItems.map(({ href, label, Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={[
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
              isActive
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            ].join(" ")}
          >
            <Icon />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
