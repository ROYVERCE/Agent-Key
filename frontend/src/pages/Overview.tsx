import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bot, CheckCircle2, Circle, FileCheck2, KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Badge, ErrorNote, Spinner } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, permissionState, type Agent, type Permission, type VerifyLog } from "../lib/api";
import { fmtDate } from "../lib/format";

export default function Overview() {
  const { token, account } = useSession();
  const agents = useQuery({ queryKey: ["agents", account?.id], queryFn: () => api<{ agents: Agent[] }>("/api/v1/agents", { token }) });
  const perms = useQuery({ queryKey: ["permissions", account?.id], queryFn: () => api<{ permissions: Permission[] }>("/api/v1/permissions", { token }) });
  const logs = useQuery({ queryKey: ["logs", account?.id], queryFn: () => api<{ logs: VerifyLog[] }>("/api/v1/logs", { token }) });
  const health = useQuery({ queryKey: ["health"], queryFn: () => api<{ ok: boolean; mode: string }>("/health") });

  const list = agents.data?.agents ?? [];
  const permissions = perms.data?.permissions ?? [];
  const byId = Object.fromEntries(list.map((a) => [a.id, a]));
  const err = agents.error || perms.error || logs.error;
  const loading = agents.isLoading || perms.isLoading;
  const stats = [
    { label: "Registered agents", icon: Bot, value: list.length },
    { label: "Active agents", icon: ShieldCheck, value: list.filter((a) => a.status === "active").length },
    { label: "Paused or revoked", icon: ShieldOff, value: list.filter((a) => a.status !== "active").length },
    { label: "Active permissions", icon: FileCheck2, value: permissions.filter((p) => permissionState(byId[p.agentId], p) === "active").length },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Every agent on this account, and whether a product would be allowed to use it right now." />
      {err && <div className="mb-4"><ErrorNote>{(err as Error).message}. Start the web server with npm run dev:web2.</ErrorNote></div>}
      <section className="card mb-6 p-6" aria-labelledby="setup-h">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="setup-h" className="text-lg font-semibold">Your path to a connected agent</h2>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
              AGENTKEY does not connect directly to an AI model. Your product's server checks each action; the agent carries its permission proof.
            </p>
          </div>
          <Link to="/roadmap" className="text-sm text-accent-strong underline underline-offset-2">View product roadmap</Link>
        </div>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            { label: "Create an agent identity", done: list.length > 0, to: "/app/agents", action: "Register an agent" },
            { label: "Issue a scoped permission", done: permissions.some((p) => permissionState(byId[p.agentId], p) === "active"), to: "/app/permissions?new=1", action: "Issue a permission" },
            { label: "Add the proof to your agent", done: permissions.some((p) => permissionState(byId[p.agentId], p) === "active"), to: "/app/permissions", action: "Copy a permission proof" },
            { label: "Verify from your product server", done: (logs.data?.logs ?? []).some((l) => l.approved), to: "/app/developer", action: "Connect your backend" },
          ].map((step) => (
            <li key={step.label} className="neo-inset flex items-start gap-3 p-4">
              {step.done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden /> : <Circle size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden />}
              <div className="min-w-0">
                <p className="text-sm font-medium">{step.label}</p>
                <Link to={step.to} className="mt-1 inline-block text-sm text-accent-strong underline underline-offset-2">{step.action}</Link>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-label="Totals" className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="neo lift p-5">
            <span className="neo-inset grid h-10 w-10 place-items-center"><s.icon size={18} className="text-accent-strong" aria-hidden /></span>
            <p className="mt-4 text-sm text-muted">{s.label}</p>
            <p className="mt-1 font-display text-4xl font-bold">{loading ? <span className="text-muted/50">…</span> : s.value}</p>
          </div>
        ))}
      </section>
      <p className="mt-2 text-xs text-muted">Counts belong to the signed-in account. Pausing or revoking an agent changes the next verification immediately.</p>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <section className="card p-6" aria-labelledby="acct-h">
          <h2 id="acct-h" className="flex items-center gap-2 text-base font-medium"><KeyRound size={16} className="text-accent" aria-hidden /> Owner account</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted">Name</dt><dd>{account?.displayName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Email</dt><dd className="truncate">{account?.email}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">Owner key</dt><dd className="break-all font-mono text-[13px]">{account?.ownerKey}</dd></div>
          </dl>
          <p className="mt-3 text-sm text-muted">This key is the identity stamped into every permission. Products never see your password.</p>
        </section>
        <section className="card p-6" aria-labelledby="env-h">
          <h2 id="env-h" className="text-base font-medium">Service status</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            <li className="flex items-center justify-between py-3"><span>Sign-in</span><Badge tone="ok">Active</Badge></li>
            <li className="flex items-center justify-between py-3"><span>Verification API</span>{health.isSuccess ? <Badge tone="ok">Reachable</Badge> : <Badge tone="warn">Not running</Badge>}</li>
          </ul>
        </section>
      </div>

      <section className="card mt-5 p-6" aria-labelledby="recent-h">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recent-h" className="text-base font-medium">Recent checks</h2>
          <Link to="/app/logs" className="text-sm text-accent-strong underline">All logs</Link>
        </div>
        {logs.isLoading && <div className="mt-4"><Spinner label="Loading logs" /></div>}
        {logs.data?.logs.length === 0 && <p className="mt-3 text-sm text-muted">No checks yet. Issue a permission, then use Try verification on that card.</p>}
        <ul className="mt-2 divide-y divide-line">
          {logs.data?.logs.slice(0, 5).map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span className="font-mono text-xs">{l.action} on {l.resource}</span>
              <span className="text-muted">{fmtDate(l.createdAt)}</span>
              <Badge tone={l.approved ? "ok" : "bad"}>{l.approved ? "Approved" : "Rejected"}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
