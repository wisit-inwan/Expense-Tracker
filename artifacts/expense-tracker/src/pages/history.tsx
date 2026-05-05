import React, { useState, useMemo } from "react";
import { useTransactions } from "@/lib/store";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { CategoryIcon } from "@/components/category-icon";
import { TransactionType, AccountType } from "@/lib/types";
import { ArrowLeftRight, Download } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const ACCOUNT_ICONS_SM: Record<AccountType, React.ReactNode> = {
  cash:    <span className="text-[11px] leading-none">💵</span>,
  ewallet: <span className="text-[11px] leading-none">📱</span>,
  bank:    <span className="text-[11px] leading-none">🏦</span>,
};

const ACCOUNT_LABELS: Record<AccountType, string> = {
  cash: "Cash", ewallet: "E-Wallet", bank: "Bank",
};

const ACCOUNT_COLORS: Record<AccountType, string> = {
  cash:    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  ewallet: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  bank:    "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
};

const formatCurrency = (amount: number) =>
  `฿${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function exportCSV(rows: ReturnType<typeof useTransactions>["transactions"]) {
  const ACCOUNT_LABEL: Record<AccountType, string> = { cash: "Cash", ewallet: "E-Wallet", bank: "Bank" };
  const header = ["Date", "Type", "Description", "Category", "Account", "To Account", "Amount (THB)"];
  const lines = rows.map((t) => [
    format(new Date(t.date), "yyyy-MM-dd"),
    t.type,
    `"${t.description.replace(/"/g, '""')}"`,
    t.category ?? "",
    ACCOUNT_LABEL[t.account],
    t.toAccount ? ACCOUNT_LABEL[t.toAccount] : "",
    t.type === "expense" ? -t.amount : t.amount,
  ].join(","));
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = `transactions_${format(new Date(), "yyyyMMdd")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function History() {
  const { transactions } = useTransactions();
  const { toast } = useToast();
  const [typeFilter, setTypeFilter]       = useState<TransactionType | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<AccountType | "all">("all");

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        const matchType     = typeFilter === "all"     || t.type     === typeFilter;
        const matchCategory = categoryFilter === "all" || t.category === categoryFilter;
        const matchAccount  = accountFilter === "all"
          || t.account === accountFilter
          || (t.type === "transfer" && t.toAccount === accountFilter);
        return matchType && matchCategory && matchAccount;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, typeFilter, categoryFilter, accountFilter]);

  const { totalIncome, totalExpense } = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, t) => {
        if (t.type === "income") acc.totalIncome += t.amount;
        else if (t.type === "expense") acc.totalExpense += t.amount;
        return acc;
      },
      { totalIncome: 0, totalExpense: 0 }
    );
  }, [filteredTransactions]);

  const categories = useMemo(() => {
    const cats = new Set(
      transactions.filter((t) => t.category).map((t) => t.category!)
    );
    return Array.from(cats);
  }, [transactions]);

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">History</h1>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 rounded-xl text-xs"
          onClick={() => {
            if (filteredTransactions.length === 0) {
              toast({ title: "Nothing to export", description: "No transactions match the current filters." });
              return;
            }
            exportCSV(filteredTransactions);
            toast({ title: "Downloaded!", description: `${filteredTransactions.length} transaction${filteredTransactions.length !== 1 ? "s" : ""} exported as CSV.` });
          }}
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </header>

      {/* Summary bar */}
      <div className="bg-secondary/50 rounded-2xl p-4 flex justify-between items-center">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">In</p>
          <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">+{formatCurrency(totalIncome)}</p>
        </div>
        <div className="w-px h-8 bg-border" />
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Out</p>
          <p className="text-sm font-semibold text-destructive">-{formatCurrency(totalExpense)}</p>
        </div>
        <div className="w-px h-8 bg-border" />
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Balance</p>
          <p className="text-sm font-semibold text-foreground">{formatCurrency(totalIncome - totalExpense)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <Select value={typeFilter} onValueChange={(val: any) => setTypeFilter(val)}>
          <SelectTrigger className="w-[110px] bg-card h-10 rounded-xl border-none shadow-sm" data-testid="filter-type">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="transfer">Transfer</SelectItem>
          </SelectContent>
        </Select>

        <Select value={accountFilter} onValueChange={(val: any) => setAccountFilter(val)}>
          <SelectTrigger className="w-[115px] bg-card h-10 rounded-xl border-none shadow-sm" data-testid="filter-account">
            <SelectValue placeholder="Account" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Accounts</SelectItem>
            <SelectItem value="cash">Cash</SelectItem>
            <SelectItem value="ewallet">E-Wallet</SelectItem>
            <SelectItem value="bank">Bank</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="flex-1 min-w-[110px] bg-card h-10 rounded-xl border-none shadow-sm" data-testid="filter-category">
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

      {/* Transaction list */}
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
                transition={{ delay: i * 0.04, duration: 0.2 }}
                className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border shadow-sm"
                data-testid={`row-transaction-${t.id}`}
              >
                <div className="flex items-center gap-3">
                  {t.type === "transfer" ? (
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                      <ArrowLeftRight className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className={`p-2 rounded-xl ${t.type === "income" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-secondary text-primary"}`}>
                      <CategoryIcon category={t.category!} className="w-5 h-5" />
                    </div>
                  )}

                  <div>
                    <p className="font-medium text-sm text-foreground">{t.description}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {t.type === "transfer" && t.toAccount ? (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary"
                          data-testid={`badge-account-${t.id}`}
                        >
                          {ACCOUNT_ICONS_SM[t.account]}
                          {ACCOUNT_LABELS[t.account]}
                          <ArrowLeftRight className="w-2.5 h-2.5" />
                          {ACCOUNT_ICONS_SM[t.toAccount]}
                          {ACCOUNT_LABELS[t.toAccount]}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${ACCOUNT_COLORS[t.account]}`}
                          data-testid={`badge-account-${t.id}`}
                        >
                          {ACCOUNT_ICONS_SM[t.account]}
                          {ACCOUNT_LABELS[t.account]}
                        </span>
                      )}
                      <p className="text-xs text-muted-foreground">{format(new Date(t.date), "MMM d, yyyy")}</p>
                    </div>
                  </div>
                </div>

                <p className={`font-semibold text-sm ${
                  t.type === "income"   ? "text-emerald-600 dark:text-emerald-400"
                  : t.type === "transfer" ? "text-primary"
                  : "text-foreground"
                }`}>
                  {t.type === "income" ? "+" : t.type === "transfer" ? "" : "-"}{formatCurrency(t.amount)}
                </p>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
