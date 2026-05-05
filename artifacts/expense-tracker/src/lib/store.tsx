import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { Transaction, AccountType } from "./types";
import { initialTransactions } from "./mock-data";

export interface AccountBalance {
  account: AccountType;
  label: string;
  income: number;
  expense: number;
  balance: number;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  accountBalances: AccountBalance[];
  totalBalance: number;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

const ACCOUNT_CONFIG: { account: AccountType; label: string }[] = [
  { account: "cash",    label: "Cash" },
  { account: "ewallet", label: "E-Wallet" },
  { account: "bank",    label: "Bank" },
];

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substring(2, 9),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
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
            // Deduct from source account
            if (t.account === account) acc.balance -= t.amount;
            // Credit to destination account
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

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction, accountBalances, totalBalance }}>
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
