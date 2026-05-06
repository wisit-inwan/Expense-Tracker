import React, { useState } from "react";
import { useTransactions } from "@/lib/store";
import { ExpenseCategory, EXPENSE_CATEGORIES } from "@/lib/types";
import { getCategoryIcon } from "@/components/category-icon";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Check, X, AlertTriangle, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formatCurrency = (amount: number) =>
  `฿${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

function getBarColor(pct: number): string {
  if (pct >= 100) return "bg-destructive";
  if (pct >= 70)  return "bg-amber-400";
  return "bg-emerald-500";
}

function getTextColor(pct: number): string {
  if (pct >= 100) return "text-destructive";
  if (pct >= 70)  return "text-amber-500";
  return "text-emerald-600 dark:text-emerald-400";
}

function StatusDot({ pct }: { pct: number }) {
  if (pct === 0) return null;
  const color =
    pct >= 100 ? "bg-destructive" :
    pct >= 70  ? "bg-amber-400" :
                 "bg-emerald-500";
  return <span className={`w-2 h-2 rounded-full ${color} shrink-0`} />;
}

export default function Budget() {
  const { currentMonthSpending, setBudget } = useTransactions();
  const [editing, setEditing] = useState<ExpenseCategory | null>(null);
  const [inputVal, setInputVal]  = useState("");

  const now = new Date();
  const monthLabel = format(now, "MMMM yyyy");

  const overBudget   = currentMonthSpending.filter((c) => c.limit && c.pct >= 100);
  const nearBudget   = currentMonthSpending.filter((c) => c.limit && c.pct >= 70 && c.pct < 100);
  const totalBudgeted = currentMonthSpending.reduce((s, c) => s + (c.limit ?? 0), 0);
  const totalSpent    = currentMonthSpending.reduce((s, c) => s + c.spent, 0);
  const overallPct    = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  function startEdit(category: ExpenseCategory, current: number | undefined) {
    setEditing(category);
    setInputVal(current !== undefined ? String(current) : "");
  }

  async function confirmEdit(category: ExpenseCategory) {
    const val = parseFloat(inputVal);
    if (!isNaN(val) && val > 0) await setBudget(category, val);
    else if (inputVal.trim() === "") await setBudget(category, undefined);
    setEditing(null);
  }

  function cancelEdit() {
    setEditing(null);
    setInputVal("");
  }

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Budget</h1>
        <p className="text-sm text-muted-foreground mt-1">{monthLabel}</p>
      </header>

      {/* Monthly overview card */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3 shadow-sm">
        <div className="flex justify-between items-baseline">
          <span className="text-sm font-medium text-muted-foreground">Total spent this month</span>
          <span className={`text-sm font-semibold ${getTextColor(overallPct)}`}>
            {Math.round(overallPct)}%
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${getBarColor(overallPct)}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(overallPct, 100)}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatCurrency(totalSpent)} spent</span>
          <span>{formatCurrency(totalBudgeted)} budgeted</span>
        </div>
      </div>

      {/* Alert banners */}
      <AnimatePresence>
        {overBudget.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 bg-destructive/10 border border-destructive/20 rounded-2xl p-4"
            data-testid="alert-over-budget"
          >
            <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-destructive">Over budget</p>
              <p className="text-xs text-destructive/80 mt-0.5">
                {overBudget.map((c) => c.category).join(", ")}
              </p>
            </div>
          </motion.div>
        )}
        {nearBudget.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 rounded-2xl p-4"
            data-testid="alert-near-budget"
          >
            <TrendingUp className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">Approaching limit</p>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                {nearBudget.map((c) => `${c.category} (${Math.round(c.pct)}%)`).join(", ")}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category rows */}
      <div className="space-y-3">
        {currentMonthSpending.map((item, i) => {
          const Icon = getCategoryIcon(item.category);
          const isEditing = editing === item.category;
          const cappedPct = Math.min(item.pct, 100);

          return (
            <motion.div
              key={item.category}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card border border-border rounded-2xl p-4 shadow-sm space-y-3"
              data-testid={`budget-row-${item.category}`}
            >
              {/* Top row: icon + name + status + edit */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-secondary text-primary">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-foreground">{item.category}</span>
                    <StatusDot pct={item.pct} />
                  </div>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    data-testid={`edit-budget-${item.category}`}
                    onClick={() => startEdit(item.category, item.limit)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Inline edit */}
              <AnimatePresence>
                {isEditing && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">฿</span>
                      <Input
                        autoFocus
                        type="number"
                        placeholder="Monthly limit"
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") confirmEdit(item.category);
                          if (e.key === "Escape") cancelEdit();
                        }}
                        className="pl-7 h-9 text-sm"
                        data-testid={`input-budget-${item.category}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => confirmEdit(item.category)}
                      className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                      data-testid={`confirm-budget-${item.category}`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="p-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                      data-testid={`cancel-budget-${item.category}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Progress bar */}
              {item.limit ? (
                <>
                  <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${getBarColor(item.pct)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${cappedPct}%` }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.04 }}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-xs font-semibold ${getTextColor(item.pct)}`}>
                      {formatCurrency(item.spent)}
                      {item.pct >= 100 && " (over!)"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      limit {formatCurrency(item.limit)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {item.spent > 0 ? `${formatCurrency(item.spent)} spent` : "No limit set"}
                  </span>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEdit(item.category, undefined)}
                      className="text-xs font-medium text-primary hover:underline"
                      data-testid={`set-budget-${item.category}`}
                    >
                      Set limit
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground pb-2">
        Tap the pencil icon to edit any limit. Leave blank to remove.
      </p>
    </div>
  );
}
