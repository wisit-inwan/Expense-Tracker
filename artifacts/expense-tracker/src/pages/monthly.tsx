import { useMemo } from "react";
import { useTransactions } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatCurrency(n: number) {
  return "฿" + n.toLocaleString("th-TH", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function formatK(n: number) {
  if (n >= 1000) return "฿" + (n / 1000).toFixed(0) + "k";
  return "฿" + n;
}

export default function Monthly() {
  const { transactions } = useTransactions();

  const monthlyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const label = MONTH_LABELS[month];

      let income = 0;
      let expense = 0;

      for (const t of transactions) {
        const td = new Date(t.date);
        if (td.getFullYear() !== year || td.getMonth() !== month) continue;
        if (t.type === "income") income += t.amount;
        else if (t.type === "expense") expense += t.amount;
      }

      return { label, income, expense, net: income - expense, year, month };
    });
  }, [transactions]);

  const totalIncome  = monthlyData.reduce((s, m) => s + m.income, 0);
  const totalExpense = monthlyData.reduce((s, m) => s + m.expense, 0);
  const totalNet     = totalIncome - totalExpense;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-card border border-border rounded-xl shadow-lg p-3 text-xs space-y-1 min-w-[130px]">
        <p className="font-semibold text-foreground mb-1">{label}</p>
        {payload.map((p: any) => (
          <div key={p.name} className="flex items-center justify-between gap-3">
            <span style={{ color: p.fill }} className="font-medium">{p.name}</span>
            <span className="text-foreground font-semibold">{formatCurrency(p.value)}</span>
          </div>
        ))}
        {payload.length === 2 && (
          <div className="flex items-center justify-between gap-3 border-t border-border pt-1 mt-1">
            <span className="text-muted-foreground">Net</span>
            <span className={`font-semibold ${payload[0].value - payload[1].value >= 0 ? "text-emerald-600" : "text-destructive"}`}>
              {formatCurrency(payload[0].value - payload[1].value)}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Monthly Trends</h1>
        <p className="text-sm text-muted-foreground mt-1">Income vs expenses — last 6 months</p>
      </header>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Income", value: totalIncome, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/30" },
          { label: "Expenses", value: totalExpense, icon: TrendingDown, color: "text-destructive", bg: "bg-red-50 dark:bg-red-950/30" },
          { label: "Saved", value: totalNet, icon: Wallet, color: totalNet >= 0 ? "text-sky-600" : "text-destructive", bg: "bg-sky-50 dark:bg-sky-950/30" },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="border-none shadow-sm">
              <CardContent className="p-3">
                <div className={`inline-flex p-1.5 rounded-lg mb-2 ${card.bg}`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
                <p className="text-[10px] font-medium text-muted-foreground leading-none mb-1">{card.label}</p>
                <p className={`text-xs font-bold leading-tight ${card.color}`}>{formatK(Math.abs(totalNet === card.value ? totalNet : card.value))}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bar chart */}
      <Card className="border-none shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Income vs Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barCategoryGap="25%" barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatK}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={false}
                  tickLine={false}
                  width={38}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--secondary))", radius: 4 }} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Monthly breakdown list */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Month by Month</h2>
        {[...monthlyData].reverse().map((m, i) => {
          const isPositive = m.net >= 0;
          return (
            <motion.div
              key={`${m.year}-${m.month}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-foreground">
                  {MONTH_LABELS[m.month]} {m.year}
                </span>
                <span className={`text-sm font-bold ${isPositive ? "text-emerald-600" : "text-destructive"}`}>
                  {isPositive ? "+" : ""}{formatCurrency(m.net)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1" />
                  {formatCurrency(m.income)}
                </span>
                <span>
                  <span className="inline-block w-2 h-2 rounded-full bg-rose-500 mr-1" />
                  {formatCurrency(m.expense)}
                </span>
              </div>
              {/* Net savings bar */}
              {(m.income > 0 || m.expense > 0) && (
                <div className="mt-2 h-1 rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isPositive ? "bg-emerald-500" : "bg-destructive"}`}
                    style={{
                      width: `${Math.min(
                        m.income > 0 ? (Math.min(m.net >= 0 ? m.net : m.expense, Math.max(m.income, m.expense)) / Math.max(m.income, m.expense)) * 100 : 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
