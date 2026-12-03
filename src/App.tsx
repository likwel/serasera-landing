import { DemoApplyDialog } from "@/components/DemoApplyDialog";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Seo } from "@/components/Seo";
import { AppShell, BadgeTierProvider } from "@/components/serasera";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import APropos from "@/pages/APropos";
import Contact from "@/pages/Contact";
import Home from "@/pages/Home";
import NotIncluded from "@/pages/NotIncluded";
import { Route, Switch } from "wouter";

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Seo />
          <Toaster />
          <DemoApplyDialog />
          <BadgeTierProvider>
            <AppShell>
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/apropos" component={APropos} />
                <Route path="/contact" component={Contact} />
                <Route>
                  <Seo title="Page introuvable · Serasera" noindex />
                  <NotIncluded />
                </Route>
              </Switch>
            </AppShell>
          </BadgeTierProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}