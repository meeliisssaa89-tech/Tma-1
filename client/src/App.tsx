
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/pages/home";
import FreeGiftPage from "@/pages/free-gift";
import NotFound from "@/pages/not-found";
import AdminLoginPage from "@/pages/admin-login";
import SecureAdminPage from "@/pages/secure-admin";
import BlockedAdminPage from "@/pages/blocked-admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/free-gift" component={FreeGiftPage} />
      <Route path="/darkcode-x9k7m2-login" component={AdminLoginPage} />
      <Route path="/darkcode-x9k7m2-panel" component={SecureAdminPage} />
      <Route path="/admin" component={BlockedAdminPage} />
      <Route path="/secure-admin-panel-2024" component={BlockedAdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="font-system">
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
