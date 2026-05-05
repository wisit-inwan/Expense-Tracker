import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Home, Plus, History, X, ArrowLeftRight, Target, BarChart2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTransactions } from "@/lib/store";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { currentMonthSpending } = useTransactions();

  // count categories that are over budget or near budget
  const alertCount = currentMonthSpending.filter((c) => c.limit && c.pct >= 70).length;

  useEffect(() => { setMenuOpen(false); }, [location]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground overflow-hidden max-w-md mx-auto relative shadow-2xl">
      <main className="flex-1 overflow-y-auto pb-20 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-6 py-3 pb-safe z-50">

        {/* Pop-up action menu */}
        <AnimatePresence>
          {menuOpen && (
            <div ref={menuRef} className="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.9 }}
                transition={{ delay: 0.05, type: "spring", stiffness: 300, damping: 24 }}
              >
                <Link href="/transfer">
                  <div
                    data-testid="nav-transfer"
                    className="flex items-center gap-2 bg-card shadow-lg border border-border px-5 py-3 rounded-2xl text-sm font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap"
                  >
                    <ArrowLeftRight className="w-4 h-4 text-primary" />
                    Transfer
                  </div>
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
              >
                <Link href="/add">
                  <div
                    data-testid="nav-add-transaction"
                    className="flex items-center gap-2 bg-card shadow-lg border border-border px-5 py-3 rounded-2xl text-sm font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4 text-primary" />
                    Add Transaction
                  </div>
                </Link>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <ul className="flex justify-between items-center">
          {/* Dashboard */}
          <li>
            <Link href="/dashboard">
              <div
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/dashboard" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-dashboard"
              >
                <Home className="w-5 h-5" />
                <span className="text-[10px] font-medium">Home</span>
              </div>
            </Link>
          </li>

          {/* Budget */}
          <li>
            <Link href="/budget">
              <div
                className={`relative flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/budget" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-budget"
              >
                <Target className="w-5 h-5" />
                {alertCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-destructive" />
                )}
                <span className="text-[10px] font-medium">Budget</span>
              </div>
            </Link>
          </li>

          {/* Center + button */}
          <li className="-mt-6">
            <button
              type="button"
              data-testid="nav-add"
              onClick={() => setMenuOpen((v) => !v)}
              className={`p-4 rounded-full shadow-lg transition-all active:scale-95 ${
                menuOpen
                  ? "bg-foreground text-background"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
                  <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X className="w-6 h-6" />
                  </motion.span>
                ) : (
                  <motion.span key="plus" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Plus className="w-6 h-6" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </li>

          {/* History */}
          <li>
            <Link href="/history">
              <div
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/history" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-history"
              >
                <History className="w-5 h-5" />
                <span className="text-[10px] font-medium">History</span>
              </div>
            </Link>
          </li>

          {/* Monthly Trends */}
          <li>
            <Link href="/monthly">
              <div
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/monthly" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-monthly"
              >
                <BarChart2 className="w-5 h-5" />
                <span className="text-[10px] font-medium">Trends</span>
              </div>
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
