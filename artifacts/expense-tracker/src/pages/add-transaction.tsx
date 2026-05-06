import React, { useState } from "react";
import { useTransactions } from "@/lib/store";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";
import { Plus, Check } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  { value: "cash",    label: "Cash",     icon: <span className="text-xl leading-none">💵</span> },
  { value: "ewallet", label: "E-Wallet", icon: <span className="text-xl leading-none">📱</span> },
  { value: "bank",    label: "Bank",     icon: <span className="text-xl leading-none">🏦</span> },
];

const EMOJI_OPTIONS = [
  "🎮","🚀","🎸","🍕","🏋️","🎨","🐾","🌿","🏠","✈️",
  "🛁","💊","👗","🍺","🎁","🔧","🛒","💰","🌟","🎯",
  "🏆","📷","🎭","🌮","🧴","💎","🚗","🎵","🐶","🌊",
  "🧘","🎪","🛍️","🍰","🎂","🧃","🏄","🎲","🧩","🏕️",
];

function NewCategoryDialog({
  open,
  onClose,
  defaultType,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  defaultType: "income" | "expense";
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🌟");
  const [catType, setCatType] = useState<"income" | "expense" | "both">(defaultType);
  const { addCustomCategory } = useTransactions();
  const { toast } = useToast();

  async function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await addCustomCategory({ name: trimmed, emoji, type: catType });
    toast({ title: "Category created", description: `"${trimmed}" has been added.` });
    onSave(trimmed);
    setName("");
    setEmoji("🌟");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-sm rounded-2xl p-6 gap-0">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-lg font-bold">New Category</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Preview */}
          <div className="flex items-center gap-3 bg-secondary/60 rounded-xl p-3">
            <span className="text-3xl">{emoji}</span>
            <span className="text-base font-semibold text-foreground">{name || "Category name"}</span>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Name</label>
            <Input
              autoFocus
              placeholder="e.g. Gym, Pet, Travel…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
              className="h-11"
              data-testid="input-category-name"
            />
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Use for</label>
            <div className="flex bg-secondary p-1 rounded-xl">
              {(["expense", "income", "both"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCatType(t)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg capitalize transition-all ${
                    catType === t
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t === "both" ? "Both" : t === "income" ? "Income" : "Expense"}
                </button>
              ))}
            </div>
          </div>

          {/* Emoji picker */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Icon</label>
            <div className="grid grid-cols-8 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {EMOJI_OPTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`text-xl p-1.5 rounded-lg transition-all ${
                    emoji === e
                      ? "bg-primary/15 ring-2 ring-primary scale-110"
                      : "hover:bg-secondary"
                  }`}
                  data-testid={`emoji-option-${e}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={!name.trim()}
            className="w-full h-11 font-semibold rounded-xl"
            data-testid="button-save-category"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Save Category
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AddTransaction() {
  const { addTransaction, customCategories } = useTransactions();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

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

  const builtInCategories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const customForType = customCategories.filter(
    (c) => c.type === type || c.type === "both"
  );

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await addTransaction({
      type: values.type,
      amount: values.amount,
      description: values.description,
      category: values.category,
      account: values.account,
      date: new Date(values.date).toISOString(),
    });

    toast({
      title: "Transaction added",
      description: "Your transaction has been recorded successfully.",
    });

    setLocation("/dashboard");
  }

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Add Transaction</h1>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

          {/* Income / Expense toggle */}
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

          {/* Amount */}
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

          {/* Description */}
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

          {/* Account selector */}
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

          {/* Category + date row */}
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
                      {builtInCategories.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                      {customForType.length > 0 && (
                        <>
                          <div className="px-2 pt-2 pb-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Custom</p>
                          </div>
                          {customForType.map((c) => (
                            <SelectItem key={c.id} value={c.name}>
                              <span className="mr-1.5">{c.emoji}</span>{c.name}
                            </SelectItem>
                          ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {/* Add category button */}
                  <button
                    type="button"
                    onClick={() => setDialogOpen(true)}
                    className="mt-1.5 flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    data-testid="button-new-category"
                  >
                    <Plus className="w-3 h-3" />
                    New category
                  </button>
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

      <NewCategoryDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        defaultType={form.watch("type")}
        onSave={(name) => form.setValue("category", name)}
      />
    </div>
  );
}
