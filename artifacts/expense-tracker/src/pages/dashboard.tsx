import React, { useMemo } from "react";
import { useTransactions } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CategoryIcon } from "@/components/category-icon";
import { format } from "date-fns";
import { motion } from "framer-motion";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Dashboard() {
  const { transactions } = useTransactions();

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    return transactions.reduce(
      (acc, t) => {
        if (t.type === "income") {
          acc.totalIncome += t.amount;
          acc.balance += t.amount;
        } else {
          acc.totalExpense += t.amount;
          acc.balance -= t.amount;
        }
        return acc;
      },
      { totalIncome: 0, totalExpense: 0, balance: 0 }
    );
  }, [transactions]);

  const expenseByCategory = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const grouped = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);

  const formatCurrency = (amount: number) => {
    return `฿${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="p-6 space-y-6">
      <header className="mb-8">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Balance</p>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          {formatCurrency(balance)}
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-sm bg-secondary/50">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Income</p>
            <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(totalIncome)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-secondary/50">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Expenses</p>
            <p className="text-lg font-semibold text-destructive">
              -{formatCurrency(totalExpense)}
            </p>
          </CardContent>
        </Card>
      </div>

      {expenseByCategory.length > 0 && (
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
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
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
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
          ))}
        </div>
      </div>
    </div>
  );
}
