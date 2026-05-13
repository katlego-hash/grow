import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Pages
import Dashboard from "./pages/dashboard";
import Properties from "./pages/properties";
import PropertyDetail from "./pages/property-detail";
import PropertyNew from "./pages/property-new";
import Investors from "./pages/investors";
import InvestorDetail from "./pages/investor-detail";
import InvestorNew from "./pages/investor-new";
import Investments from "./pages/investments";
import Distributions from "./pages/distributions";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/properties" component={Properties} />
        <Route path="/properties/new" component={PropertyNew} />
        <Route path="/properties/:id" component={PropertyDetail} />
        
        <Route path="/investors" component={Investors} />
        <Route path="/investors/new" component={InvestorNew} />
        <Route path="/investors/:id" component={InvestorDetail} />
        
        <Route path="/investments" component={Investments} />
        <Route path="/distributions" component={Distributions} />
        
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
