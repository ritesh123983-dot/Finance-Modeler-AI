import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/Layout";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Terminal from "@/pages/terminal";
import Models from "@/pages/models";
import Datasets from "@/pages/datasets";
import Portfolios from "@/pages/portfolios";
import Scenarios from "@/pages/scenarios";
import Simulations from "@/pages/simulations";
import Transcripts from "@/pages/transcripts";
import Memos from "@/pages/memos";
import KPIs from "@/pages/kpis";
import Macro from "@/pages/macro";
import Risk from "@/pages/risk";
import Ratios from "@/pages/ratios";
import SEC from "@/pages/sec";
import Watchlist from "@/pages/watchlist";
import Prompts from "@/pages/prompts";
import Workspaces from "@/pages/workspaces";
import Alerts from "@/pages/alerts";
import Audit from "@/pages/audit";
import AIChat from "@/pages/ai-chat";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/terminal" component={Terminal} />
        <Route path="/models" component={Models} />
        <Route path="/models/new" component={Models} />
        <Route path="/datasets" component={Datasets} />
        <Route path="/portfolios" component={Portfolios} />
        <Route path="/scenarios" component={Scenarios} />
        <Route path="/simulations" component={Simulations} />
        <Route path="/transcripts" component={Transcripts} />
        <Route path="/memos" component={Memos} />
        <Route path="/kpis" component={KPIs} />
        <Route path="/macro" component={Macro} />
        <Route path="/risk" component={Risk} />
        <Route path="/ratios" component={Ratios} />
        <Route path="/sec" component={SEC} />
        <Route path="/watchlist" component={Watchlist} />
        <Route path="/prompts" component={Prompts} />
        <Route path="/workspaces" component={Workspaces} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/audit" component={Audit} />
        <Route path="/ai" component={AIChat} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
