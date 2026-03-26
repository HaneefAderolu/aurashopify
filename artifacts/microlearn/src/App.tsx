import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUserState } from "./hooks/use-user-state";

// Pages
import Feed from "./pages/Feed";
import Topics from "./pages/Topics";
import Generate from "./pages/Generate";
import Profile from "./pages/Profile";
import Onboarding from "./pages/Onboarding";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { needsOnboarding, isLoading } = useUserState();
  
  if (isLoading) return null; // Or a full screen loader
  
  if (needsOnboarding) {
    return <Onboarding />;
  }

  return <Component {...rest} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/onboard" component={Onboarding} />
      <Route path="/">
        {() => <ProtectedRoute component={Feed} />}
      </Route>
      <Route path="/topics">
        {() => <ProtectedRoute component={Topics} />}
      </Route>
      <Route path="/generate">
        {() => <ProtectedRoute component={Generate} />}
      </Route>
      <Route path="/profile">
        {() => <ProtectedRoute component={Profile} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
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
