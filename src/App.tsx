import { DemoApplyDialog } from "@/components/DemoApplyDialog";
import ErrorBoundary from "@/components/ErrorBoundary";
import { AppShell, BadgeTierProvider } from "@/components/serasera";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Home from "@/pages/Home";
import NotIncluded from "@/pages/NotIncluded";
import { Route, Switch } from "wouter";

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster />
          <DemoApplyDialog />
          <BadgeTierProvider>
            <AppShell>
              <Switch>
                <Route path="/" component={Home} />
                <Route component={NotIncluded} />
              </Switch>
            </AppShell>
          </BadgeTierProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
