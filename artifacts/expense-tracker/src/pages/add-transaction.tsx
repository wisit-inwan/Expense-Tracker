import React, { useState } from "react";
import { useTransactions } from "@/lib/store";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";
import { Banknote, Smartphone, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { IncomeCategory, ExpenseCategory, AccountType } from "@/lib/types";

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive({ message: "Amount must be positive" }),
  description: z.string().min(1, { message: "Description is required" }),
  category: z.string().min(1, { message: "Category is required" }),
  account: z.enum(["cash", "ewallet", "bank"], { required_error: "Please select an account" }),
  date: z.string().min(1, { message: "Date is required" }),
});

const INCOME_CATEGORIES: IncomeCategory[] = ["Salary", "Freelance", "Investment", "Gift", "Other"];
const EXPENSE_CATEGORIES: ExpenseCategory[] = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Bills", "Education", "Other"];

const ACCOUNTS: { value: AccountType; label: string; icon: React.ReactNode }[] = [
  { value: "cash",    label: "Cash",     icon: <Banknote className="w-4 h-4" /> },
  { value: "ewallet", label: "E-Wallet", icon: <Smartphone className="w-4 h-4" /> },
  { value: "bank",    label: "Bank",     icon: <Building2 className="w-4 h-4" /> },
];

export default function AddTransaction() {
  const { addTransaction } = useTransactions();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "expense",
      amount: undefined,
      description: "",
      category: "",
      account: undefined,
      date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const type = form.watch("type");
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function onSubmit(values: z.infer<typeof formSchema>) {
    addTransaction({
      type: values.type,
      amount: values.amount,
      description: values.description,
      category: values.category as any,
      account: values.account,
      date: new Date(values.date).toISOString(),
    });

    toast({
      title: "Transaction added",
      description: "Your transaction has been recorded successfully.",
    });

    setLocation("/");
  }

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Add Transaction</h1>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <div className="flex bg-secondary p-1 rounded-xl">
                  <button
                    type="button"
                    data-testid="toggle-expense"
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                      field.value === "expense"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => { field.onChange("expense"); form.setValue("category", ""); }}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    data-testid="toggle-income"
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                      field.value === "income"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => { field.onChange("income"); form.setValue("category", ""); }}
                  >
                    Income
                  </button>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount (฿)</FormLabel>
                <FormControl>
                  <Input data-testid="input-amount" type="number" step="0.01" placeholder="0.00" {...field} className="text-lg h-12" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input data-testid="input-description" placeholder="e.g. Coffee" {...field} className="h-12" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="account"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account / Wallet</FormLabel>
                <div className="grid grid-cols-3 gap-2">
                  {ACCOUNTS.map((acc) => (
                    <button
                      key={acc.value}
                      type="button"
                      data-testid={`account-${acc.value}`}
                      onClick={() => field.onChange(acc.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                        field.value === acc.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {acc.icon}
                      {acc.label}
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12" data-testid="select-category">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input data-testid="input-date" type="date" {...field} className="h-12" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="w-full h-14 text-base font-semibold rounded-xl" data-testid="button-submit">
            Save Transaction
          </Button>
        </form>
      </Form>
    </div>
  );
}
