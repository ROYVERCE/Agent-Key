import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Badge, ConfirmButton, CopyButton, ErrorNote, Field, PermBadge, Spinner, inputCls } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, permissionState, type Agent, type Permission } from "../lib/api";
import { fmtDate, timeLeft } from "../lib/format";

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[190px_1fr]">
      <dt className="text-sm text-muted">{k}</dt>
      <dd className="min-w-0 break-all text-sm">{children}</dd>
    </div>
  );
}

export default function AgentDetails() {
  const { agentId = "" } = useParams();
  const { token, account } = useSession();
  const qc = useQueryClient();
  const agents = useQuery({ queryKey: ["agents", account?.id], queryFn: () => api<{ agents: Agent[] }>("/api/v1/agents", { token }) });
  const perms = useQuery({ queryKey: ["permissions", account?.id], queryFn: () => api<{ permissions: Permission[] }>("/api/v1/permissions", { token }) });
  const agent = agents.data?.agents.find((a) => a.id === agentId);
  const mine = (perms.data?.permissions ?? []).filter((p) => p.agentId === agent?.id);

  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function run(label: string, path: string, body?: unknown) {
    setBusy(label); setError(null);
    try {
      await api(path, { method: body ? "PATCH" : "POST", token, body });
      await qc.invalidateQueries({ queryKey: ["agents", account?.id] });
      await qc.invalidateQueries({ queryKey: ["permissions", account?.id] });
      setEditing(false);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update the agent."); }
    finally { setBusy(null); }
  }

  if (agents.isLoading) return <Spinner label="Loading agent" />;
  if (!agent) return <ErrorNote>That agent is not on this account. <Link className="underline" to="/app/agents">Back to My Agents</Link></ErrorNote>;

  const tone = agent.status === "active" ? "ok" : agent.status === "inactive" ? "warn" : "bad";

  return (
    <>
      <Link to="/app/agents" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft size={15} aria-hidden /> My Agents</Link>
      <PageHeader title={agent.name} description={agent.description || "No description."}
        action={<Badge tone={tone}>{agent.status === "active" ? "Active" : agent.status === "inactive" ? "Paused" : "Revoked"}</Badge>} />
      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}

      <dl className="card divide-y divide-line">
        <Row k="Agent ID"><span className="font-mono text-xs">{agent.id}</span> <CopyButton text={agent.id} /></Row>
        <Row k="Owner key"><span className="font-mono text-xs">{account?.ownerKey}</span></Row>
        <Row k="Version">{agent.version}. Raising it makes every earlier permission fail.</Row>
        <Row k="Registered">{fmtDate(agent.createdAt)}</Row>
      </dl>

      <section className="card mt-5 p-5" aria-labelledby="connect-h">
        <h2 id="connect-h" className="text-lg font-semibold">Connect this agent to your product</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          The agent does not call AGENTKEY directly. Give the permission proof to the agent, then have your product's server check that proof before it performs the action.
        </p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          <li className="neo-inset p-4"><p className="text-xs text-accent-strong">1 · Authorize</p><p className="mt-1 text-sm">Create a permission for this agent with the exact action and resource.</p><Link className="mt-3 inline-block text-sm text-accent-strong underline" to={`/app/permissions?new=1&agent=${agent.id}`}>Create permission</Link></li>
          <li className="neo-inset p-4"><p className="text-xs text-accent-strong">2 · Pass the proof</p><p className="mt-1 text-sm">Copy the proof from Permissions and provide it to the agent runtime.</p><Link className="mt-3 inline-block text-sm text-accent-strong underline" to="/app/permissions">View permissions</Link></li>
          <li className="neo-inset p-4"><p className="text-xs text-accent-strong">3 · Gate the action</p><p className="mt-1 text-sm">Your server sends the proof and this agent ID to the verify endpoint. Only continue when approved is true.</p><Link className="mt-3 inline-block text-sm text-accent-strong underline" to="/app/developer">Open integration guide</Link></li>
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-muted">Keep the verification API key on your server only. Never put it in a browser or inside an agent prompt.</p>
      </section>

      {agent.status !== "revoked" && (
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-quiet" disabled={!!busy} onClick={() => { setName(agent.name); setDescription(agent.description); setEditing(true); }}>Edit details</button>
          {agent.status === "active"
            ? <button className="btn-quiet" disabled={!!busy} onClick={() => run("pause", `/api/v1/agents/${agent.id}`, { status: "inactive" })}>{busy === "pause" ? "Pausing" : "Pause agent"}</button>
            : <button className="btn-quiet" disabled={!!busy} onClick={() => run("resume", `/api/v1/agents/${agent.id}`, { status: "active" })}>{busy === "resume" ? "Resuming" : "Resume agent"}</button>}
          <ConfirmButton label="Invalidate all permissions" confirmLabel="Invalidate now" disabled={!!busy} onConfirm={() => run("bump", `/api/v1/agents/${agent.id}/invalidate`)} />
          <ConfirmButton label="Revoke agent" confirmLabel="Revoke permanently" disabled={!!busy} onConfirm={() => run("revoke", `/api/v1/agents/${agent.id}/revoke`)} />
        </div>
      )}

      {editing && (
        <form className="card mt-5 space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); void run("save", `/api/v1/agents/${agent.id}`, { name, description }); }}>
          <Field label="Name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></Field>
          <Field label="Description"><textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} /></Field>
          <div className="flex gap-3"><button className="btn-primary" disabled={!!busy}>Save</button><button type="button" className="btn-quiet" onClick={() => setEditing(false)}>Cancel</button></div>
        </form>
      )}

      <section className="mt-8" aria-labelledby="perms-h">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="perms-h" className="text-xl font-semibold">Permissions</h2>
          {agent.status === "active" && <Link className="btn-quiet" to={`/app/permissions?new=1&agent=${agent.id}`}>New permission</Link>}
        </div>
        {mine.length === 0 && <p className="text-sm text-muted">No permissions yet.</p>}
        <ul className="grid gap-3">
          {mine.map((p) => (
            <li key={p.id} className="neo flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="mt-1 font-mono text-xs text-muted">{p.action} on {p.resource}</p>
              </div>
              <div className="text-right">
                <PermBadge state={permissionState(agent, p)} />
                <p className="mt-1 text-xs text-muted">{timeLeft(p.expiresAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
