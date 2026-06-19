"use client";

import { useEffect, useState } from "react";

type Income = {
  id: string;
  amount: number;
  source: string;
  notes?: string;
  created_at: string;
};

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
      {children}
    </label>
  );
}

export default function IncomePage() {
  const [income, setIncome] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ amount: "", source: "", notes: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function load() {
    const res = await fetch("/api/income");
    const data = await res.json();
    setIncome(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setSubmitting(true);

    const res = await fetch("/api/income", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const { error: msg } = await res.json();
      setError(msg || "Failed to add income.");
      setSubmitting(false);
      return;
    }

    setForm({ amount: "", source: "", notes: "" });
    setSuccess(true);
    await load();
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 3000);
  }

  const total = income.reduce((sum, i) => sum + Number(i.amount), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Income
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Track your income sources
          </p>
        </div>
        {income.length > 0 && (
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Total</p>
            <p className="text-lg font-bold tabular-nums" style={{ color: "var(--income)" }}>
              ${total.toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {/* Add form */}
      <div
        className="rounded-xl p-6"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <h2 className="text-sm font-semibold mb-5" style={{ color: "var(--text-primary)" }}>
          Add Income
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Amount</Label>
              <div className="relative">
                <span
                  className="absolute left-3 inset-y-0 flex items-center text-sm pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                >
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  className="field pl-6"
                  required
                />
              </div>
            </div>
            <div>
              <Label>Source</Label>
              <input
                type="text"
                placeholder="Salary, Freelance, Bonus..."
                value={form.source}
                onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                className="field"
                required
              />
            </div>
          </div>
          <div>
            <Label>
              Notes{" "}
              <span className="normal-case" style={{ color: "var(--text-muted)" }}>
                (optional)
              </span>
            </Label>
            <input
              type="text"
              placeholder="Add a note..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="field"
            />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Adding..." : "Add Income"}
            </button>
            {error && (
              <p className="text-xs" style={{ color: "var(--expense)" }}>
                {error}
              </p>
            )}
            {success && (
              <p className="text-xs" style={{ color: "var(--income)" }}>
                ✓ Income added
              </p>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      <div>
        <h2
          className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: "var(--text-secondary)" }}
        >
          All Income
        </h2>
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          {loading ? (
            <div className="p-3 space-y-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-lg animate-pulse"
                  style={{ background: "var(--surface-elevated)" }}
                />
              ))}
            </div>
          ) : income.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                No income recorded yet
              </p>
            </div>
          ) : (
            <div className="p-2">
              {income.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--surface-elevated)] transition-colors"
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs"
                    style={{ background: "var(--income-bg)", color: "var(--income)" }}
                  >
                    ↑
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {item.source}
                    </p>
                    {item.notes && (
                      <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: "var(--income)" }}
                    >
                      +${Number(item.amount).toFixed(2)}
                    </span>
                    <span className="text-xs w-24 text-right" style={{ color: "var(--text-muted)" }}>
                      {new Date(item.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
