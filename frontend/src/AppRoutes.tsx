import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppLayout from "./components/AppLayout";
const Overview = lazy(() => import("./pages/Overview"));
const MyAgents = lazy(() => import("./pages/MyAgents"));
const AgentDetails = lazy(() => import("./pages/AgentDetails"));
const Permissions = lazy(() => import("./pages/Permissions"));
const VerificationLogs = lazy(() => import("./pages/VerificationLogs"));
const DeveloperApi = lazy(() => import("./pages/DeveloperApi"));
const Settings = lazy(() => import("./pages/Settings"));
import EmptyState from "./components/EmptyState";
import { SessionProvider } from "./hooks/useSession";
import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, gcTime: 10 * 60_000, retry: 1, refetchOnWindowFocus: false, refetchOnReconnect: false } } });

export default function AppRoutes() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><span className="text-sm text-muted">Loading this workspace page…</span></div>}>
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
        </Suspense>
      </SessionProvider>
    </QueryClientProvider>
  );
}
