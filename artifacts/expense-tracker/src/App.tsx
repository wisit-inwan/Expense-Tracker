import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import AddTransaction from "@/pages/add-transaction";
import History from "@/pages/history";
import Transfer from "@/pages/transfer";
import Budget from "@/pages/budget";
import Monthly from "@/pages/monthly";
import { Layout } from "@/components/layout";
import { TransactionProvider } from "@/lib/store";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/add" component={AddTransaction} />
      <Route path="/transfer" component={Transfer} />
      <Route path="/history" component={History} />
      <Route path="/budget" component={Budget} />
      <Route path="/monthly" component={Monthly} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <TransactionProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
          </WouterRouter>
          <Toaster />
        </TransactionProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
