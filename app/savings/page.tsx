"use client";

import { useEffect, useState } from "react";

type SavingsGoal = {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
};

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
      {children}
    </label>
  );
}

export default function SavingsPage() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<{ id: string; value: string } | null>(null);
  const [form, setForm] = useState({ name: "", target_amount: "", current_amount: "" });
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/savings");
    const data = await res.json();
    setGoals(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const res = await fetch("/api/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const { error: msg } = await res.json();
      setError(msg || "Failed to add goal.");
      setSubmitting(false);
      return;
    }

    setForm({ name: "", target_amount: "", current_amount: "" });
    await load();
    setSubmitting(false);
  }

  async function handleUpdate(id: string) {
    if (!editing) return;

    const res = await fetch("/api/savings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, current_amount: Number(editing.value) }),
    });

    if (res.ok) {
      setEditing(null);
      await load();
    }
  }

  const totalSaved = goals.reduce((sum, g) => sum + Number(g.current_amount), 0);
  const totalTarget = goals.reduce((sum, g) => sum + Number(g.target_amount), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Savings Goals
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Track progress toward your goals
          </p>
        </div>
        {goals.length > 0 && (
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Saved</p>
            <p className="text-lg font-bold tabular-nums" style={{ color: "var(--balance)" }}>
              ${totalSaved.toFixed(2)}
              <span className="text-xs font-normal ml-1" style={{ color: "var(--text-muted)" }}>
                / ${totalTarget.toFixed(2)}
              </span>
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
          New Goal
        </h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <Label>Goal Name</Label>
            <input
              type="text"
              placeholder="Emergency Fund, Vacation, New Car..."
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="field"
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Target Amount</Label>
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
                  value={form.target_amount}
                  onChange={(e) => setForm((f) => ({ ...f, target_amount: e.target.value }))}
                  className="field pl-6"
                  required
                />
              </div>
            </div>
            <div>
              <Label>
                Starting Amount{" "}
                <span className="normal-case" style={{ color: "var(--text-muted)" }}>
                  (optional)
                </span>
              </Label>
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
                  value={form.current_amount}
                  onChange={(e) => setForm((f) => ({ ...f, current_amount: e.target.value }))}
                  className="field pl-6"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Creating..." : "Create Goal"}
            </button>
            {error && (
              <p className="text-xs" style={{ color: "var(--expense)" }}>
                {error}
              </p>
            )}
          </div>
        </form>
      </div>

      {/* Goals list */}
      <div>
        <h2
          className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: "var(--text-secondary)" }}
        >
          Your Goals
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-32 rounded-xl animate-pulse"
                style={{ background: "var(--surface)" }}
              />
            ))}
          </div>
        ) : goals.length === 0 ? (
          <div
            className="rounded-xl py-12 text-center"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              No savings goals yet
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const current = Number(goal.current_amount);
              const target = Number(goal.target_amount);
              const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
              const isComplete = pct >= 100;
              const isEditing = editing?.id === goal.id;

              return (
                <div
                  key={goal.id}
                  className="rounded-xl p-5"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  {/* Goal header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                        {goal.name}
                      </h3>
                      <p className="text-xs mt-0.5 tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        ${current.toFixed(2)} saved of ${target.toFixed(2)}
                      </p>
                    </div>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ml-4"
                      style={{
                        background: isComplete ? "var(--income-bg)" : "var(--balance-bg)",
                        color: isComplete ? "var(--income)" : "var(--balance)",
                      }}
                    >
                      {pct}%
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div
                    className="w-full h-1.5 rounded-full mb-4"
                    style={{ background: "var(--surface-elevated)" }}
                  >
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: isComplete ? "var(--income)" : "var(--accent)",
                      }}
                    />
                  </div>

                  {/* Update controls */}
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <span
                          className="absolute left-2.5 inset-y-0 flex items-center text-xs pointer-events-none"
                          style={{ color: "var(--text-muted)" }}
                        >
                          $
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editing.value}
                          onChange={(e) =>
                            setEditing((ed) => (ed ? { ...ed, value: e.target.value } : null))
                          }
                          className="field pl-5 text-xs py-1.5 w-32"
                          autoFocus
                        />
                      </div>
                      <button
                        onClick={() => handleUpdate(goal.id)}
                        className="text-xs font-semibold transition-colors"
                        style={{ color: "var(--accent)" }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditing(null)}
                        className="text-xs transition-colors"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditing({ id: goal.id, value: String(goal.current_amount) })}
                      className="text-xs font-medium transition-colors"
                      style={{ color: "var(--accent)" }}
                    >
                      {isComplete ? "✓ Goal reached · Update" : "Update progress"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
