import { RefreshCw, ScrollText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { Badge, ErrorNote, Spinner } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, type VerifyLog } from "../lib/api";
import { fmtDate } from "../lib/format";

export default function VerificationLogs() {
  const { token, account } = useSession();
  const logs = useQuery({ queryKey: ["logs", account?.id], queryFn: () => api<{ logs: VerifyLog[] }>("/api/v1/logs", { token }) });

  return (
    <>
      <PageHeader title="Verification Logs" description="Every approval and rejection for agents on this account."
        action={<button className="btn-quiet" onClick={() => logs.refetch()} disabled={logs.isFetching}><RefreshCw size={15} className={logs.isFetching ? "animate-spin" : ""} aria-hidden /> Refresh</button>} />
      {logs.isLoading && <Spinner label="Loading logs" />}
      {logs.error && <ErrorNote>{(logs.error as Error).message}</ErrorNote>}
      {logs.data?.logs.length === 0 && <EmptyState icon={ScrollText} title="No verification logs" body="Logs appear after you try a verification, or after a product calls POST /api/v1/verify." />}
      {!!logs.data?.logs.length && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>{["Time", "Agent", "Action", "Resource", "Result", "Reason"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.data.logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{fmtDate(l.createdAt)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.agentId}</td>
                  <td className="px-4 py-3">{l.action}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.resource}</td>
                  <td className="px-4 py-3"><Badge tone={l.approved ? "ok" : "bad"}>{l.approved ? "Approved" : "Rejected"}</Badge></td>
                  <td className="px-4 py-3 text-muted">{l.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
