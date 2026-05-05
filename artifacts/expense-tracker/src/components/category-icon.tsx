import React from "react";
import {
  Utensils, Car, ShoppingBag, Music, Heart, Zap, BookOpen,
  Briefcase, Laptop, TrendingUp, Gift, Circle,
} from "lucide-react";
import { useTransactions } from "@/lib/store";

const BUILT_IN_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Food:          Utensils,
  Transport:     Car,
  Shopping:      ShoppingBag,
  Entertainment: Music,
  Health:        Heart,
  Bills:         Zap,
  Education:     BookOpen,
  Salary:        Briefcase,
  Freelance:     Laptop,
  Investment:    TrendingUp,
  Gift:          Gift,
  Other:         Circle,
};

export function getCategoryIcon(category: string): React.ComponentType<{ className?: string }> {
  return BUILT_IN_ICON_MAP[category] ?? Circle;
}

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const { customCategories } = useTransactions();
  const custom = customCategories.find((c) => c.name === category);

  if (custom) {
    return (
      <span className={`inline-flex items-center justify-center leading-none ${className ?? ""}`} style={{ fontSize: "1.1em" }}>
        {custom.emoji}
      </span>
    );
  }

  const Icon = getCategoryIcon(category);
  return <Icon className={className} />;
}
