import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { Transaction, AccountType, ExpenseCategory, BudgetLimits, CustomCategory } from "./types";
import { initialTransactions } from "./mock-data";

export interface AccountBalance {
  account: AccountType;
  label: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategorySpending {
  category: ExpenseCategory;
  spent: number;
  limit: number | undefined;
  pct: number;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  accountBalances: AccountBalance[];
  totalBalance: number;
  budgets: BudgetLimits;
  setBudget: (category: ExpenseCategory, limit: number | undefined) => void;
  currentMonthSpending: CategorySpending[];
  customCategories: CustomCategory[];
  addCustomCategory: (cat: Omit<CustomCategory, "id">) => void;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

const ACCOUNT_CONFIG: { account: AccountType; label: string }[] = [
  { account: "cash",    label: "Cash" },
  { account: "ewallet", label: "E-Wallet" },
  { account: "bank",    label: "Bank" },
];

const DEFAULT_BUDGETS: BudgetLimits = {
  Food:          3000,
  Transport:     1000,
  Shopping:      5000,
  Entertainment: 2000,
  Health:        1500,
  Bills:         3000,
  Education:     3000,
};

const BUILT_IN_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food", "Transport", "Shopping", "Entertainment", "Health", "Bills", "Education", "Other",
];

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [budgets, setBudgets] = useState<BudgetLimits>(DEFAULT_BUDGETS);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    setTransactions((prev) => [
      { ...transaction, id: Math.random().toString(36).substring(2, 9) },
      ...prev,
    ]);
  };

  const setBudget = (category: ExpenseCategory, limit: number | undefined) => {
    setBudgets((prev) => {
      const next = { ...prev };
      if (limit === undefined) delete next[category];
      else next[category] = limit;
      return next;
    });
  };

  const addCustomCategory = (cat: Omit<CustomCategory, "id">) => {
    setCustomCategories((prev) => [
      ...prev,
      { ...cat, id: Math.random().toString(36).substring(2, 9) },
    ]);
  };

  const accountBalances = useMemo<AccountBalance[]>(() => {
    return ACCOUNT_CONFIG.map(({ account, label }) => {
      const result = transactions.reduce(
        (acc, t) => {
          if (t.type === "income" && t.account === account) {
            acc.income += t.amount;
            acc.balance += t.amount;
          } else if (t.type === "expense" && t.account === account) {
            acc.expense += t.amount;
            acc.balance -= t.amount;
          } else if (t.type === "transfer") {
            if (t.account === account) acc.balance -= t.amount;
            if (t.toAccount === account) acc.balance += t.amount;
          }
          return acc;
        },
        { income: 0, expense: 0, balance: 0 }
      );
      return { account, label, ...result };
    });
  }, [transactions]);

  const totalBalance = useMemo(
    () => accountBalances.reduce((sum, a) => sum + a.balance, 0),
    [accountBalances]
  );

  const currentMonthSpending = useMemo<CategorySpending[]>(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const spent: Partial<Record<string, number>> = {};
    for (const t of transactions) {
      if (t.type !== "expense" || !t.category) continue;
      const d = new Date(t.date);
      if (d.getFullYear() !== year || d.getMonth() !== month) continue;
      spent[t.category] = (spent[t.category] ?? 0) + t.amount;
    }

    return BUILT_IN_EXPENSE_CATEGORIES.map((category) => {
      const s = spent[category] ?? 0;
      const limit = budgets[category];
      return { category, spent: s, limit, pct: limit ? Math.min((s / limit) * 100, 999) : 0 };
    });
  }, [transactions, budgets]);

  return (
    <TransactionContext.Provider
      value={{
        transactions, addTransaction,
        accountBalances, totalBalance,
        budgets, setBudget, currentMonthSpending,
        customCategories, addCustomCategory,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error("useTransactions must be used within a TransactionProvider");
  }
  return context;
}
