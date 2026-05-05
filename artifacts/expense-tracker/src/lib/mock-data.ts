import { Transaction } from "./types";

export const initialTransactions: Transaction[] = [
  { id: "1", type: "income", amount: 45000, description: "Monthly Salary", category: "Salary", date: "2026-05-01T09:00:00Z" },
  { id: "2", type: "income", amount: 12000, description: "Web Design Project", category: "Freelance", date: "2026-05-05T14:30:00Z" },
  { id: "3", type: "expense", amount: 250, description: "Lunch at Cafe", category: "Food", date: "2026-05-02T12:00:00Z" },
  { id: "4", type: "expense", amount: 180, description: "Coffee & Snacks", category: "Food", date: "2026-05-04T10:15:00Z" },
  { id: "5", type: "expense", amount: 320, description: "Dinner with friends", category: "Food", date: "2026-05-06T19:45:00Z" },
  { id: "6", type: "expense", amount: 150, description: "BTS Skytrain", category: "Transport", date: "2026-05-02T08:30:00Z" },
  { id: "7", type: "expense", amount: 90, description: "Taxi ride", category: "Transport", date: "2026-05-05T18:00:00Z" },
  { id: "8", type: "expense", amount: 2400, description: "New shoes", category: "Shopping", date: "2026-05-03T15:20:00Z" },
  { id: "9", type: "expense", amount: 890, description: "T-shirt", category: "Shopping", date: "2026-04-28T14:00:00Z" },
  { id: "10", type: "expense", amount: 450, description: "Movie ticket", category: "Entertainment", date: "2026-04-25T20:00:00Z" },
  { id: "11", type: "expense", amount: 600, description: "Netflix & Spotify", category: "Entertainment", date: "2026-05-01T00:00:00Z" },
  { id: "12", type: "expense", amount: 350, description: "Pharmacy", category: "Health", date: "2026-04-20T11:30:00Z" },
  { id: "13", type: "expense", amount: 1200, description: "Electricity Bill", category: "Bills", date: "2026-05-07T09:00:00Z" },
  { id: "14", type: "expense", amount: 599, description: "Internet Bill", category: "Bills", date: "2026-05-08T10:00:00Z" },
  { id: "15", type: "expense", amount: 1500, description: "Online Course", category: "Education", date: "2026-04-15T16:45:00Z" }
];
