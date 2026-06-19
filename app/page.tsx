"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Income = {
  id: string;
  amount: number;
  source: string;
  notes?: string;
  created_at: string;
};

type Expense = {
  id: string;
  amount: number;
  category: string;
  notes?: string;
  created_at: string;
};

type TxVariant = "income" | "expense";

function StatCard({
  label,
  amount,
  variant,
}: {
  label: string;
  amount: number;
  variant: "income" | "expense" | "balance";
}) {
  const isNegativeBalance = variant === "balance" && amount < 0;

  const config = {
    income: {
      bg: "var(--income-bg)",
      border: "var(--income-border)",
      text: "var(--income)",
      iconBg: "rgba(52,211,153,0.15)",
      icon: (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 10.5V2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M3 6L6.5 2.5L10 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    expense: {
      bg: "var(--expense-bg)",
      border: "var(--expense-border)",
      text: "var(--expense)",
      iconBg: "rgba(248,113,113,0.15)",
      icon: (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 2.5V10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M3 7L6.5 10.5L10 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    balance: {
      bg: isNegativeBalance ? "var(--expense-bg)" : "var(--balance-bg)",
      border: isNegativeBalance ? "var(--expense-border)" : "var(--balance-border)",
      text: isNegativeBalance ? "var(--expense)" : "var(--balance)",
      iconBg: isNegativeBalance ? "rgba(248,113,113,0.15)" : "rgba(129,140,248,0.15)",
      icon: (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M2 6.5h9M6.5 2l4.5 4.5L6.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  }[variant];

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{ background: config.bg, border: `1px solid ${config.border}` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
          {label}
        </span>
        <span
          className="w-7 h-7 rounded-md flex items-center justify-center"
          style={{ background: config.iconBg, color: config.text }}
        >
          {config.icon}
        </span>
      </div>
      <p className="text-2xl font-bold tracking-tight tabular-nums" style={{ color: config.text }}>
        ${Math.abs(amount).toFixed(2)}
      </p>
    </div>
  );
}

function TxRow({
  label,
  notes,
  amount,
  type,
  date,
}: {
  label: string;
  notes?: string;
  amount: number;
  type: TxVariant;
  date: string;
}) {
  const isIncome = type === "income";
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface-elevated)] transition-colors">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs"
        style={{
          background: isIncome ? "var(--income-bg)" : "var(--expense-bg)",
          color: isIncome ? "var(--income)" : "var(--expense)",
        }}
      >
        {isIncome ? "↑" : "↓"}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
          {label}
        </p>
        {notes && (
          <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
            {notes}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span
          className="text-sm font-semibold tabular-nums"
          style={{ color: isIncome ? "var(--income)" : "var(--expense)" }}
        >
          {isIncome ? "+" : "−"}${Number(amount).toFixed(2)}
        </span>
        <span className="text-xs w-16 text-right" style={{ color: "var(--text-muted)" }}>
          {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div
      className="rounded-xl p-5 h-28 animate-pulse"
      style={{ background: "var(--surface)" }}
    />
  );
}

export default function Dashboard() {
  const [income, setIncome] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [incRes, expRes] = await Promise.all([
        fetch("/api/income"),
        fetch("/api/expenses"),
      ]);
      setIncome(await incRes.json());
      setExpenses(await expRes.json());
      setLoading(false);
    }
    load();
  }, []);

  const totalIncome = income.reduce((sum, i) => sum + Number(i.amount), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const netBalance = totalIncome - totalExpenses;

  const recent = [
    ...income.slice(0, 5).map((i) => ({ ...i, type: "income" as TxVariant, label: i.source })),
    ...expenses.slice(0, 5).map((e) => ({ ...e, type: "expense" as TxVariant, label: e.category })),
  ]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Overview
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Your financial snapshot
        </p>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Income" amount={totalIncome} variant="income" />
          <StatCard label="Total Expenses" amount={totalExpenses} variant="expense" />
          <StatCard label="Net Balance" amount={netBalance} variant="balance" />
        </div>
      )}

      {/* Recent transactions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Recent Transactions
          </h2>
          <div className="flex items-center gap-3">
            <Link
              href="/income"
              className="text-xs transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              + Income
            </Link>
            <Link
              href="/expenses"
              className="text-xs transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              + Expense
            </Link>
          </div>
        </div>

        <div
          className="rounded-xl overflow-hidden"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          {loading ? (
            <div className="p-3 space-y-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-11 rounded-lg animate-pulse"
                  style={{ background: "var(--surface-elevated)" }}
                />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center px-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ background: "var(--surface-elevated)" }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--text-muted)" }}>
                  <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>
                No transactions yet
              </p>
              <Link
                href="/income"
                className="text-sm font-medium transition-colors"
                style={{ color: "var(--accent)" }}
              >
                Add your first income →
              </Link>
            </div>
          ) : (
            <div className="p-2">
              {recent.map((tx) => (
                <TxRow
                  key={`${tx.type}-${tx.id}`}
                  label={tx.label}
                  notes={tx.notes}
                  amount={tx.amount}
                  type={tx.type}
                  date={tx.created_at}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
