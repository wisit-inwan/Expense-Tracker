import { Transaction } from "./types";

export const initialTransactions: Transaction[] = [
  { id: "1",  type: "income",   amount: 45000, description: "Monthly Salary",         category: "Salary",        account: "bank",    date: "2026-05-01T09:00:00Z" },
  { id: "2",  type: "income",   amount: 12000, description: "Web Design Project",     category: "Freelance",     account: "bank",    date: "2026-05-05T14:30:00Z" },
  { id: "3",  type: "expense",  amount: 250,   description: "Lunch at Cafe",           category: "Food",          account: "cash",    date: "2026-05-02T12:00:00Z" },
  { id: "4",  type: "expense",  amount: 180,   description: "Coffee & Snacks",         category: "Food",          account: "ewallet", date: "2026-05-04T10:15:00Z" },
  { id: "5",  type: "expense",  amount: 320,   description: "Dinner with Friends",     category: "Food",          account: "cash",    date: "2026-05-06T19:45:00Z" },
  { id: "6",  type: "expense",  amount: 150,   description: "BTS Skytrain",            category: "Transport",     account: "ewallet", date: "2026-05-02T08:30:00Z" },
  { id: "7",  type: "expense",  amount: 90,    description: "Taxi Ride",               category: "Transport",     account: "cash",    date: "2026-05-05T18:00:00Z" },
  { id: "8",  type: "expense",  amount: 2400,  description: "New Shoes",               category: "Shopping",      account: "ewallet", date: "2026-05-03T15:20:00Z" },
  { id: "9",  type: "expense",  amount: 890,   description: "T-Shirt",                 category: "Shopping",      account: "bank",    date: "2026-04-28T14:00:00Z" },
  { id: "10", type: "expense",  amount: 450,   description: "Movie Ticket",            category: "Entertainment", account: "ewallet", date: "2026-04-25T20:00:00Z" },
  { id: "11", type: "expense",  amount: 600,   description: "Netflix & Spotify",       category: "Entertainment", account: "bank",    date: "2026-05-01T00:00:00Z" },
  { id: "12", type: "expense",  amount: 350,   description: "Pharmacy",                category: "Health",        account: "cash",    date: "2026-04-20T11:30:00Z" },
  { id: "13", type: "expense",  amount: 1200,  description: "Electricity Bill",        category: "Bills",         account: "bank",    date: "2026-05-07T09:00:00Z" },
  { id: "14", type: "expense",  amount: 599,   description: "Internet Bill",           category: "Bills",         account: "bank",    date: "2026-05-08T10:00:00Z" },
  { id: "15", type: "expense",  amount: 1500,  description: "Online Course",           category: "Education",     account: "bank",    date: "2026-04-15T16:45:00Z" },
  { id: "16", type: "transfer", amount: 5000,  description: "Top-up E-Wallet",         account: "bank",    toAccount: "ewallet", date: "2026-04-30T11:00:00Z" },
  { id: "17", type: "transfer", amount: 2000,  description: "Cash to Wallet",          account: "cash",    toAccount: "ewallet", date: "2026-05-03T09:30:00Z" },
];
