import React from "react";
import { 
  Utensils, Car, ShoppingBag, Music, Heart, Zap, BookOpen, 
  Briefcase, Laptop, TrendingUp, Gift, Circle 
} from "lucide-react";
import { Category } from "@/lib/types";

export function getCategoryIcon(category: Category) {
  switch (category) {
    case "Food": return Utensils;
    case "Transport": return Car;
    case "Shopping": return ShoppingBag;
    case "Entertainment": return Music;
    case "Health": return Heart;
    case "Bills": return Zap;
    case "Education": return BookOpen;
    case "Salary": return Briefcase;
    case "Freelance": return Laptop;
    case "Investment": return TrendingUp;
    case "Gift": return Gift;
    case "Other": return Circle;
    default: return Circle;
  }
}

export function CategoryIcon({ category, className }: { category: Category, className?: string }) {
  const Icon = getCategoryIcon(category);
  return <Icon className={className} />;
}
