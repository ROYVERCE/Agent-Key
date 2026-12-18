import { Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppLayout from "./components/AppLayout";
import Overview from "./pages/Overview";
import MyAgents from "./pages/MyAgents";
import AgentDetails from "./pages/AgentDetails";
import Permissions from "./pages/Permissions";
import VerificationLogs from "./pages/VerificationLogs";
import DeveloperApi from "./pages/DeveloperApi";
import Settings from "./pages/Settings";
import EmptyState from "./components/EmptyState";
import { SessionProvider } from "./hooks/useSession";
import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 5_000, retry: 1, refetchOnWindowFocus: false } } });

export default function AppRoutes() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Overview />} />
            <Route path="agents" element={<MyAgents />} />
            <Route path="agents/:agentId" element={<AgentDetails />} />
            <Route path="permissions" element={<Permissions />} />
            <Route path="logs" element={<VerificationLogs />} />
            <Route path="developer" element={<DeveloperApi />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<div><EmptyState icon={SearchX} title="That dashboard page does not exist" body="Choose a page from the side menu." /><p className="mt-4 text-center"><Link className="text-accent-strong underline" to="/app">Go to Overview</Link></p></div>} />
          </Route>
        </Routes>
      </SessionProvider>
    </QueryClientProvider>
  );
}
