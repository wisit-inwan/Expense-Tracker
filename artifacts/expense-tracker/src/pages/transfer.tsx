import React from "react";
import { useTransactions } from "@/lib/store";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";
import { ArrowRight } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { AccountType } from "@/lib/types";

const formSchema = z
  .object({
    fromAccount: z.enum(["cash", "ewallet", "bank"], { required_error: "Select source wallet" }),
    toAccount: z.enum(["cash", "ewallet", "bank"], { required_error: "Select destination wallet" }),
    amount: z.coerce.number().positive({ message: "Amount must be positive" }),
    description: z.string().min(1, { message: "Description is required" }),
    date: z.string().min(1, { message: "Date is required" }),
  })
  .refine((d) => d.fromAccount !== d.toAccount, {
    message: "Source and destination must be different wallets",
    path: ["toAccount"],
  });

const ACCOUNTS: { value: AccountType; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "cash",    label: "Cash",     icon: <span className="text-2xl leading-none">💵</span>, color: "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400" },
  { value: "ewallet", label: "E-Wallet", icon: <span className="text-2xl leading-none">📱</span>, color: "border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400" },
  { value: "bank",    label: "Bank",     icon: <span className="text-2xl leading-none">🏦</span>, color: "border-sky-400 bg-sky-50 text-sky-700 dark:bg-sky-900/20 dark:text-sky-400" },
];

function AccountSelector({
  value,
  onChange,
  label,
  testPrefix,
  disabledValue,
}: {
  value: AccountType | undefined;
  onChange: (v: AccountType) => void;
  label: string;
  testPrefix: string;
  disabledValue?: AccountType;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex flex-col gap-2">
        {ACCOUNTS.map((acc) => {
          const isDisabled = acc.value === disabledValue;
          const isSelected = acc.value === value;
          return (
            <button
              key={acc.value}
              type="button"
              disabled={isDisabled}
              data-testid={`${testPrefix}-${acc.value}`}
              onClick={() => onChange(acc.value)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-sm font-medium
                ${isDisabled ? "opacity-30 cursor-not-allowed border-border bg-muted text-muted-foreground" : ""}
                ${isSelected && !isDisabled ? `${acc.color} border-2` : ""}
                ${!isSelected && !isDisabled ? "border-border bg-card text-muted-foreground hover:border-primary/40" : ""}
              `}
            >
              {acc.icon}
              <span>{acc.label}</span>
              {isSelected && !isDisabled && (
                <span className="ml-auto w-2 h-2 rounded-full bg-current" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Transfer() {
  const { addTransaction } = useTransactions();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fromAccount: undefined,
      toAccount: undefined,
      amount: undefined,
      description: "",
      date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const fromAccount = form.watch("fromAccount");
  const toAccount   = form.watch("toAccount");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await addTransaction({
      type: "transfer",
      amount: values.amount,
      description: values.description,
      account: values.fromAccount,
      toAccount: values.toAccount,
      date: new Date(values.date).toISOString(),
    });

    toast({
      title: "Transfer recorded",
      description: `Moved ฿${values.amount.toLocaleString()} from ${
        ACCOUNTS.find((a) => a.value === values.fromAccount)?.label
      } to ${ACCOUNTS.find((a) => a.value === values.toAccount)?.label}.`,
    });

    setLocation("/dashboard");
  }

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Transfer</h1>
        <p className="text-sm text-muted-foreground mt-1">Move money between your wallets</p>
      </header>

      {/* From → To preview */}
      <div className="flex items-center justify-center gap-3 py-4">
        <div className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all ${
          fromAccount ? ACCOUNTS.find((a) => a.value === fromAccount)!.color : "border-dashed border-border text-muted-foreground"
        }`}>
          {fromAccount
            ? ACCOUNTS.find((a) => a.value === fromAccount)!.icon
            : <span className="text-2xl opacity-30">💵</span>}
          <span className="text-xs font-medium">
            {fromAccount ? ACCOUNTS.find((a) => a.value === fromAccount)!.label : "From"}
          </span>
        </div>
        <ArrowRight className="w-5 h-5 text-primary shrink-0" />
        <div className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all ${
          toAccount ? ACCOUNTS.find((a) => a.value === toAccount)!.color : "border-dashed border-border text-muted-foreground"
        }`}>
          {toAccount
            ? ACCOUNTS.find((a) => a.value === toAccount)!.icon
            : <span className="text-2xl opacity-30">🏦</span>}
          <span className="text-xs font-medium">
            {toAccount ? ACCOUNTS.find((a) => a.value === toAccount)!.label : "To"}
          </span>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

          <FormField
            control={form.control}
            name="fromAccount"
            render={({ field }) => (
              <FormItem>
                <AccountSelector
                  value={field.value}
                  onChange={field.onChange}
                  label="From Wallet"
                  testPrefix="from"
                  disabledValue={toAccount}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="toAccount"
            render={({ field }) => (
              <FormItem>
                <AccountSelector
                  value={field.value}
                  onChange={field.onChange}
                  label="To Wallet"
                  testPrefix="to"
                  disabledValue={fromAccount}
                />
                <FormMessage />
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
                <FormLabel>Note (optional)</FormLabel>
                <FormControl>
                  <Input data-testid="input-description" placeholder="e.g. Top-up E-Wallet" {...field} className="h-12" />
                </FormControl>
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

          <Button type="submit" className="w-full h-14 text-base font-semibold rounded-xl" data-testid="button-submit">
            Confirm Transfer
          </Button>
        </form>
      </Form>
    </div>
  );
}
