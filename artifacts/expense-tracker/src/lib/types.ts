export type TransactionType = 'income' | 'expense' | 'transfer';

export type AccountType = 'cash' | 'ewallet' | 'bank';

export type IncomeCategory = 'Salary' | 'Freelance' | 'Investment' | 'Gift' | 'Other';
export type ExpenseCategory = 'Food' | 'Transport' | 'Shopping' | 'Entertainment' | 'Health' | 'Bills' | 'Education' | 'Other';

export type Category = IncomeCategory | ExpenseCategory;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills', 'Education', 'Other',
];

export type BudgetLimits = Partial<Record<ExpenseCategory, number>>;

export interface CustomCategory {
  id: string;
  name: string;
  emoji: string;
  type: 'income' | 'expense' | 'both';
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category?: string; // string to support custom category names
  date: string;
  account: AccountType;
  toAccount?: AccountType;
}

export const ACCOUNT_LABELS: Record<AccountType, string> = {
  cash: 'Cash',
  ewallet: 'E-Wallet',
  bank: 'Bank',
};
