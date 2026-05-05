import React, { useMemo } from "react";
import { useTransactions } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CategoryIcon } from "@/components/category-icon";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { ArrowLeftRight, LogOut } from "lucide-react";
import { AccountType } from "@/lib/types";
import { useClerk, useUser } from "@clerk/react";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const ACCOUNT_ICONS: Record<AccountType, React.ReactNode> = {
  cash:    <span className="text-base leading-none">💵</span>,
  ewallet: <span className="text-base leading-none">📱</span>,
  bank:    <span className="text-base leading-none">🏦</span>,
};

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

export default function Dashboard() {
  const { transactions, accountBalances, totalBalance } = useTransactions();
  const { signOut } = useClerk();
  const { user } = useUser();

  const expenseByCategory = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const grouped = expenses.reduce((acc, t) => {
      acc[t.category!] = (acc[t.category!] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <header className="mb-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">
                {user?.firstName?.[0] ?? user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ?? "U"}
              </span>
            </div>
            <p className="text-sm font-medium text-foreground">
              Hi, {user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "there"} 👋
            </p>
          </div>
          <button
            onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL || "/" })}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors px-2 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Balance</p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground" data-testid="text-total-balance">
          {formatCurrency(totalBalance)}
        </h1>
      </header>

      {/* Per-account balance cards */}
      <div className="grid grid-cols-3 gap-3">
        {accountBalances.map((acc) => (
          <motion.div
            key={acc.account}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            data-testid={`card-account-${acc.account}`}
          >
            <Card className="border-none shadow-sm bg-card">
              <CardContent className="p-3">
                <div className={`inline-flex p-1.5 rounded-lg mb-2 ${ACCOUNT_COLORS[acc.account]}`}>
                  {ACCOUNT_ICONS[acc.account]}
                </div>
                <p className="text-[11px] font-medium text-muted-foreground mb-0.5">{acc.label}</p>
                <p className="text-sm font-bold text-foreground leading-tight">
                  {formatCurrency(acc.balance)}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Income / Expense summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-sm bg-secondary/50">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Income</p>
            <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(accountBalances.reduce((s, a) => s + a.income, 0))}
            </p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-secondary/50">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Expenses</p>
            <p className="text-lg font-semibold text-destructive">
              -{formatCurrency(accountBalances.reduce((s, a) => s + a.expense, 0))}
            </p>
          </CardContent>
        </Card>
      </div>

      {expenseByCategory.length > 0 && (
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {expenseByCategory.map((entry, index) => {
                const totalExpense = expenseByCategory.reduce((s, e) => s + e.value, 0);
                const pct = totalExpense > 0 ? Math.round((entry.value / totalExpense) * 100) : 0;
                return (
                  <div key={entry.name} className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-xs text-foreground font-medium truncate">{entry.name}</span>
                    <span className="text-xs text-muted-foreground ml-auto shrink-0">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground">Recent Transactions</h2>
        <div className="space-y-3">
          {recentTransactions.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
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
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                        {ACCOUNT_ICONS_SM[t.account]}
                        {ACCOUNT_LABELS[t.account]}
                        <ArrowLeftRight className="w-2.5 h-2.5" />
                        {ACCOUNT_ICONS_SM[t.toAccount]}
                        {ACCOUNT_LABELS[t.toAccount]}
                      </span>
                    ) : (
                      <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${ACCOUNT_COLORS[t.account]}`}>
                        {ACCOUNT_ICONS_SM[t.account]}
                        {ACCOUNT_LABELS[t.account]}
                      </span>
                    )}
                    <p className="text-xs text-muted-foreground">{format(new Date(t.date), "MMM d")}</p>
                  </div>
                </div>
              </div>
              <p className={`font-semibold text-sm ${
                t.type === "income" ? "text-emerald-600 dark:text-emerald-400"
                : t.type === "transfer" ? "text-primary"
                : "text-foreground"
              }`}>
                {t.type === "income" ? "+" : t.type === "transfer" ? "" : "-"}{formatCurrency(t.amount)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
