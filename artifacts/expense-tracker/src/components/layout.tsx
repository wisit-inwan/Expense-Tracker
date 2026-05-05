import React from "react";
import { Link, useLocation } from "wouter";
import { Home, PlusCircle, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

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

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border px-6 py-3 pb-safe z-50">
        <ul className="flex justify-between items-center">
          <li>
            <Link href="/">
              <div 
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-dashboard"
              >
                <Home className="w-6 h-6" />
                <span className="text-[10px] font-medium">Dashboard</span>
              </div>
            </Link>
          </li>
          <li className="-mt-6">
            <Link href="/add">
              <div 
                className="bg-primary text-primary-foreground p-4 rounded-full shadow-lg hover:bg-primary/90 transition-transform active:scale-95"
                data-testid="nav-add"
              >
                <PlusCircle className="w-7 h-7" />
              </div>
            </Link>
          </li>
          <li>
            <Link href="/history">
              <div 
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  location === "/history" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="nav-history"
              >
                <History className="w-6 h-6" />
                <span className="text-[10px] font-medium">History</span>
              </div>
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
