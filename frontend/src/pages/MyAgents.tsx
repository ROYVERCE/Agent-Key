import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Plus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { Badge, ErrorNote, Field, Spinner, inputCls } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, type Agent } from "../lib/api";
import { fmtDate } from "../lib/format";

function RegisterForm({ onClose }: { onClose: () => void }) {
  const { token, account } = useSession();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Agent | null>(null);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(null);
    try {
      const data = await api<{ agent: Agent }>("/api/v1/agents", { token, body: { name, description } });
      setCreated(data.agent);
      await qc.invalidateQueries({ queryKey: ["agents", account?.id] });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not register the agent."); }
    finally { setBusy(false); }
  }

  if (created) {
    return (
      <div className="card p-5">
        <p className="font-medium">Agent registered to your account</p>
        <p className="mt-1 break-all font-mono text-xs text-muted">{created.id}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link className="btn-primary" to={`/app/permissions?new=1&agent=${created.id}`}>Issue a permission</Link>
          <button className="btn-quiet" onClick={onClose}>Done</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <Field label="Agent name">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="Chart reader" disabled={busy} />
      </Field>
      <Field label="Description" hint="Do not include secrets or personal data. This stays on your account.">
        <textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} placeholder="Reads one patient chart and nothing else" disabled={busy} />
      </Field>
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex gap-3">
        <button className="btn-primary" disabled={busy || !name.trim()}>{busy ? "Registering" : "Register agent"}</button>
        <button type="button" className="btn-quiet" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

const tone = { active: "ok", inactive: "warn", revoked: "bad" } as const;
const label = { active: "Active", inactive: "Paused", revoked: "Revoked" };

export default function MyAgents() {
  const { token, account } = useSession();
  const [params, setParams] = useSearchParams();
  const open = params.get("new") === "1";
  const agents = useQuery({ queryKey: ["agents", account?.id], queryFn: () => api<{ agents: Agent[] }>("/api/v1/agents", { token }) });

  return (
    <>
      <PageHeader title="My Agents" description="Each agent belongs to this sign-in. You can pause it, invalidate its permissions, or revoke it."
        action={!open ? <button className="btn-primary" onClick={() => setParams({ new: "1" })}><Plus size={16} aria-hidden /> Register agent</button> : undefined} />
      {open && <div className="mb-6"><RegisterForm onClose={() => setParams({})} /></div>}
      {agents.isLoading && <Spinner label="Loading agents" />}
      {agents.error && <ErrorNote>{(agents.error as Error).message}</ErrorNote>}
      {agents.data?.agents.length === 0 && !open && <EmptyState icon={Bot} title="No agents yet" body="Register an agent, then issue a permission a product can check." />}
      <ul className="grid gap-4">
        {agents.data?.agents.map((a) => (
          <li key={a.id}>
            <Link to={`/app/agents/${a.id}`} className="neo lift block p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-semibold">{a.name}</p>
                  <p className="mt-1 break-all font-mono text-xs text-muted">{a.id}</p>
                </div>
                <Badge tone={tone[a.status]}>{label[a.status]}</Badge>
              </div>
              {a.description && <p className="mt-3 text-sm leading-relaxed text-muted">{a.description}</p>}
              <p className="mt-3 text-xs text-muted">Registered {fmtDate(a.createdAt)} · version {a.version}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
