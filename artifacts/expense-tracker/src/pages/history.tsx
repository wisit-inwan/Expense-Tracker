import React, { useState, useMemo } from "react";
import { useTransactions } from "@/lib/store";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { CategoryIcon } from "@/components/category-icon";
import { TransactionType } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function History() {
  const { transactions } = useTransactions();
  const [typeFilter, setTypeFilter] = useState<TransactionType | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchType = typeFilter === "all" || t.type === typeFilter;
      const matchCategory = categoryFilter === "all" || t.category === categoryFilter;
      return matchType && matchCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, typeFilter, categoryFilter]);

  const { totalIncome, totalExpense } = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, t) => {
        if (t.type === "income") acc.totalIncome += t.amount;
        else acc.totalExpense += t.amount;
        return acc;
      },
      { totalIncome: 0, totalExpense: 0 }
    );
  }, [filteredTransactions]);

  const formatCurrency = (amount: number) => {
    return `฿${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const categories = useMemo(() => {
    const cats = new Set(transactions.map(t => t.category));
    return Array.from(cats);
  }, [transactions]);

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">History</h1>
      </header>

      <div className="bg-secondary/50 rounded-2xl p-4 flex justify-between items-center">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">In</p>
          <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">+{formatCurrency(totalIncome)}</p>
        </div>
        <div className="w-px h-8 bg-border"></div>
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Out</p>
          <p className="text-sm font-semibold text-destructive">-{formatCurrency(totalExpense)}</p>
        </div>
        <div className="w-px h-8 bg-border"></div>
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Total</p>
          <p className="text-sm font-semibold text-foreground">{formatCurrency(totalIncome - totalExpense)}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Select value={typeFilter} onValueChange={(val: any) => setTypeFilter(val)}>
          <SelectTrigger className="w-[120px] bg-card h-10 rounded-xl border-none shadow-sm">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="flex-1 bg-card h-10 rounded-xl border-none shadow-sm">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {filteredTransactions.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-muted-foreground"
            >
              <p className="text-sm">No transactions found</p>
            </motion.div>
          ) : (
            filteredTransactions.map((t, i) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05, duration: 0.2 }}
                className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-secondary text-primary'}`}>
                    <CategoryIcon category={t.category} className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">{t.description}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(t.date), "MMM d, yyyy")}</p>
                  </div>
                </div>
                <p className={`font-semibold text-sm ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </p>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
