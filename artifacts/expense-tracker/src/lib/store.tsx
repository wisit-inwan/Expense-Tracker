import React, { createContext, useContext, useMemo, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListTransactions,
  useCreateTransaction,
  useDeleteTransaction,
  useListCustomCategories,
  useCreateCustomCategory,
  useListBudgets,
  useSetBudget,
  useDeleteBudget,
  getListTransactionsQueryKey,
  getListCustomCategoriesQueryKey,
  getListBudgetsQueryKey,
} from "@workspace/api-client-react";
import { Transaction, AccountType, ExpenseCategory, BudgetLimits, CustomCategory } from "./types";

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
  isLoading: boolean;
  addTransaction: (transaction: Omit<Transaction, "id">) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  accountBalances: AccountBalance[];
  totalBalance: number;
  budgets: BudgetLimits;
  setBudget: (category: ExpenseCategory, limit: number | undefined) => Promise<void>;
  currentMonthSpending: CategorySpending[];
  customCategories: CustomCategory[];
  addCustomCategory: (cat: Omit<CustomCategory, "id">) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

const ACCOUNT_CONFIG: { account: AccountType; label: string }[] = [
  { account: "cash",    label: "Cash" },
  { account: "ewallet", label: "E-Wallet" },
  { account: "bank",    label: "Bank" },
];

const BUILT_IN_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food", "Transport", "Shopping", "Entertainment", "Health", "Bills", "Education", "Other",
];

function toTransaction(row: {
  id: string;
  type: string;
  amount: string;
  description: string;
  category?: string | null;
  date: string;
  account: string;
  toAccount?: string | null;
}): Transaction {
  return {
    id: row.id,
    type: row.type as Transaction["type"],
    amount: parseFloat(row.amount),
    description: row.description,
    category: row.category ?? undefined,
    date: row.date,
    account: row.account as AccountType,
    toAccount: row.toAccount as AccountType | undefined,
  };
}

export function TransactionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();

  const { data: rawTransactions = [], isLoading: txLoading } = useListTransactions();
  const { data: rawCategories = [], isLoading: catLoading } = useListCustomCategories();
  const { data: rawBudgets = [] } = useListBudgets();

  const createTxMutation = useCreateTransaction();
  const deleteTxMutation = useDeleteTransaction();
  const createCatMutation = useCreateCustomCategory();
  const setBudgetMutation = useSetBudget();
  const deleteBudgetMutation = useDeleteBudget();

  const transactions = useMemo<Transaction[]>(
    () => rawTransactions.map(toTransaction),
    [rawTransactions]
  );

  const customCategories = useMemo<CustomCategory[]>(
    () =>
      rawCategories.map((c) => ({
        id: c.id,
        name: c.name,
        emoji: c.emoji,
        type: c.type as CustomCategory["type"],
      })),
    [rawCategories]
  );

  const budgets = useMemo<BudgetLimits>(() => {
    const result: BudgetLimits = {};
    for (const b of rawBudgets) {
      result[b.category as ExpenseCategory] = parseFloat(b.limitAmount);
    }
    return result;
  }, [rawBudgets]);

  const addTransaction = async (transaction: Omit<Transaction, "id">): Promise<void> => {
    await createTxMutation.mutateAsync({
      data: {
        type: transaction.type,
        amount: String(transaction.amount),
        description: transaction.description,
        category: transaction.category ?? null,
        date: transaction.date,
        account: transaction.account,
        toAccount: transaction.toAccount ?? null,
      },
    });
    await qc.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
  };

  const deleteTransaction = async (id: string): Promise<void> => {
    await deleteTxMutation.mutateAsync({ id });
    await qc.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
  };

  const setBudget = async (category: ExpenseCategory, limit: number | undefined): Promise<void> => {
    if (limit === undefined) {
      await deleteBudgetMutation.mutateAsync({ category });
    } else {
      await setBudgetMutation.mutateAsync({
        category,
        data: { limitAmount: String(limit) },
      });
    }
    await qc.invalidateQueries({ queryKey: getListBudgetsQueryKey() });
  };

  const addCustomCategory = async (cat: Omit<CustomCategory, "id">): Promise<void> => {
    await createCatMutation.mutateAsync({ data: cat });
    await qc.invalidateQueries({ queryKey: getListCustomCategoriesQueryKey() });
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

  const isLoading = txLoading || catLoading;

  return (
    <TransactionContext.Provider
      value={{
        transactions, isLoading,
        addTransaction, deleteTransaction,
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
