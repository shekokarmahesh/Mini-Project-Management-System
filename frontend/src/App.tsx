import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApolloProvider } from "@apollo/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { client } from "@/lib/apollo-client";
import { OrganizationProvider } from "@/contexts/organization-context";
import Dashboard from "./pages/Dashboard";
import TaskBoard from "./pages/TaskBoard";
import Projects from "./pages/Projects";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import TeamMembers from "./pages/TeamMembers";
import Settings from "./pages/Settings";
import Performance from "./pages/Performance";
import NotFound from "./pages/NotFound";

const App = () => (
  <ApolloProvider client={client}>
    <OrganizationProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<TaskBoard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/team" element={<TeamMembers />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/performance" element={<Performance />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </OrganizationProvider>
  </ApolloProvider>
);

export default App;
