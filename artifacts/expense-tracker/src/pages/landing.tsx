import { Link } from "wouter";
import { motion } from "framer-motion";
import { Wallet, PieChart, History, Target, ArrowRight } from "lucide-react";

const features = [
  { icon: Wallet,   label: "Multi-wallet",   desc: "Cash, E-Wallet & Bank — tracked separately" },
  { icon: PieChart, label: "Visual insights", desc: "Pie charts and monthly trends at a glance"  },
  { icon: Target,   label: "Budget planner",  desc: "Set limits and get alerts before you overspend" },
  { icon: History,  label: "Full history",    desc: "Filter, search, and export all transactions"  },
];

export default function Landing() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background max-w-md mx-auto shadow-2xl">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16 pb-8 text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30"
        >
          <span className="text-4xl font-black text-white leading-none">฿</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Expense Tracker</h1>
          <p className="mt-2 text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
            Track every baht, effortlessly. Stay on top of your finances with a beautiful, simple dashboard.
          </p>
        </motion.div>

        {/* Feature list */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full space-y-3 text-left"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + i * 0.07 }}
              className="flex items-center gap-4 bg-card border border-border rounded-2xl p-3.5 shadow-sm"
            >
              <div className="p-2 rounded-xl bg-primary/10">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* CTA buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="px-8 pb-12 space-y-3"
      >
        <Link href="/sign-up">
          <div className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold rounded-2xl py-4 text-sm shadow-lg shadow-primary/30 active:scale-95 transition-transform cursor-pointer">
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
        <Link href="/sign-in">
          <div className="w-full flex items-center justify-center gap-2 bg-card text-foreground font-semibold rounded-2xl py-4 text-sm border border-border active:scale-95 transition-transform cursor-pointer">
            Sign In
          </div>
        </Link>
        <p className="text-center text-xs text-muted-foreground pt-1">
          Your data stays private and secure
        </p>
      </motion.div>
    </div>
  );
}
