import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileCheck2, Plus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { CodeBlock, ConfirmButton, CopyButton, ErrorNote, Field, PermBadge, Spinner, inputCls } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, permissionState, verifyCall, type Agent, type Permission } from "../lib/api";
import { fmtDate, timeLeft } from "../lib/format";

const EXPIRY = [{ label: "1 hour", s: 3600 }, { label: "24 hours", s: 86400 }, { label: "7 days", s: 604800 }];
const EXAMPLES = [
  { label: "Read a patient chart", name: "Read chart", action: "read_record", resource: "patient-chart", expiry: 86400, limit: "" },
  { label: "Request a payout up to $10", name: "Request payout", action: "request_payment", resource: "payouts", expiry: 3600, limit: "10" },
];

function Creator({ onClose }: { onClose: () => void }) {
  const { token, account } = useSession();
  const qc = useQueryClient();
  const agents = useQuery({ queryKey: ["agents", account?.id], queryFn: () => api<{ agents: Agent[] }>("/api/v1/agents", { token }) });
  const usable = (agents.data?.agents ?? []).filter((a) => a.status === "active");
  const presetAgent = new URLSearchParams(window.location.search).get("agent") ?? "";

  const [agentId, setAgentId] = useState(presetAgent);
  const [name, setName] = useState("");
  const [action, setAction] = useState("");
  const [resource, setResource] = useState("");
  const [limit, setLimit] = useState("");
  const [expiry, setExpiry] = useState(86400);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function apply(example: typeof EXAMPLES[number]) {
    setName(example.name); setAction(example.action); setResource(example.resource); setExpiry(example.expiry); setLimit(example.limit);
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (limit.trim() !== "" && Number.isNaN(Number(limit))) { setError("Enter a spending cap as a number, or leave it empty."); return; }
    setBusy(true); setError(null);
    try {
      await api("/api/v1/permissions", {
        token,
        body: {
          agentId, name, action, resource, expirySeconds: expiry,
          spendingLimitUsd: limit.trim() === "" ? null : Number(limit),
        },
      });
      await qc.invalidateQueries({ queryKey: ["permissions", account?.id] });
      onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not issue the permission."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => <button type="button" key={ex.label} className="btn-quiet !min-h-[36px] text-xs" onClick={() => apply(ex)}>{ex.label}</button>)}
      </div>
      <Field label="Agent">
        <select className={inputCls} value={agentId} onChange={(e) => setAgentId(e.target.value)} required>
          <option value="">Choose an active agent</option>
          {usable.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </Field>
      <Field label="Permission name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="Read chart" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Action" hint="Letters, numbers, _ . : / -"><input className={inputCls} value={action} onChange={(e) => setAction(e.target.value)} required placeholder="read_record" /></Field>
        <Field label="Resource"><input className={inputCls} value={resource} onChange={(e) => setResource(e.target.value)} required placeholder="patient-chart" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Spending cap in USD" hint="Leave empty if this permission cannot move money.">
          <input className={inputCls} inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="10" />
        </Field>
        <Field label="Expires">
          <select className={inputCls} value={expiry} onChange={(e) => setExpiry(Number(e.target.value))}>
            {EXPIRY.map((o) => <option key={o.s} value={o.s}>{o.label}</option>)}
          </select>
        </Field>
      </div>
      {usable.length === 0 && <p className="text-sm text-muted">Register an active agent before issuing a permission.</p>}
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex gap-3">
        <button className="btn-primary" disabled={busy || !agentId}>{busy ? "Issuing" : "Issue permission"}</button>
        <button type="button" className="btn-quiet" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

function Card({ permission, agent }: { permission: Permission; agent?: Agent }) {
  const { token, account } = useSession();
  const qc = useQueryClient();
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const state = permissionState(agent, permission);
  const cap = permission.spendingLimitCents == null ? "No spending" : `Up to $${(permission.spendingLimitCents / 100).toFixed(2)}`;
  const proofJson = JSON.stringify({
    requestId: "req-" + permission.id.slice(-12),
    agentId: permission.agentId,
    action: permission.action,
    resource: permission.resource,
    proof: permission.proof,
  }, null, 2);

  async function tryIt() {
    setBusy(true); setError(null);
    try {
      const data = await verifyCall({
        apiKey: account!.verifyApiKey,
        requestId: `req-${crypto.randomUUID()}`,
        agentId: permission.agentId,
        action: permission.action,
        resource: permission.resource,
        proof: permission.proof,
      });
      setResult(`${data.approved ? "Approved" : "Rejected"}: ${data.reason}`);
      await qc.invalidateQueries({ queryKey: ["logs", account?.id] });
    } catch (e) { setError(e instanceof Error ? e.message : "Verification failed."); }
    finally { setBusy(false); }
  }

  async function revoke() {
    setError(null);
    try {
      await api(`/api/v1/permissions/${permission.id}/revoke`, { method: "POST", token });
      await qc.invalidateQueries({ queryKey: ["permissions", account?.id] });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not revoke."); }
  }

  return (
    <article className="neo p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{permission.name}</h2>
          <p className="mt-1 font-mono text-xs text-muted">{permission.action} on {permission.resource}</p>
        </div>
        <PermBadge state={state} />
      </div>
      <p className="mt-3 text-sm text-muted">{cap} · {timeLeft(permission.expiresAt)} · issued {fmtDate(permission.createdAt)}</p>
      <p className="mt-1 text-xs text-muted">Agent {agent?.name ?? permission.agentId}</p>
      {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
      {result && <p className="mt-3 text-sm font-medium" role="status">{result}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-primary !min-h-[40px]" disabled={busy} onClick={() => void tryIt()}>{busy ? "Checking" : "Try verification"}</button>
        <CopyButton text={permission.proof} label="Copy proof" />
        <CopyButton text={proofJson} label="Copy request" />
        {state === "active" && <ConfirmButton label="Revoke" confirmLabel="Revoke permission" onConfirm={() => void revoke()} />}
      </div>
      <div className="mt-4"><CodeBlock label="Proof the agent carries" code={permission.proof} /></div>
    </article>
  );
}

export default function Permissions() {
  const { token, account } = useSession();
  const [params, setParams] = useSearchParams();
  const open = params.get("new") === "1";
  const agents = useQuery({ queryKey: ["agents", account?.id], queryFn: () => api<{ agents: Agent[] }>("/api/v1/agents", { token }) });
  const perms = useQuery({ queryKey: ["permissions", account?.id], queryFn: () => api<{ permissions: Permission[] }>("/api/v1/permissions", { token }) });
  const byId = Object.fromEntries((agents.data?.agents ?? []).map((a) => [a.id, a]));

  return (
    <>
      <PageHeader title="Permissions" description="A permission lets one agent do one action on one resource until it expires, or until you revoke it."
        action={!open ? <button className="btn-primary" onClick={() => setParams({ new: "1" })}><Plus size={16} aria-hidden /> New permission</button> : undefined} />
      {open && <div className="mb-6"><Creator onClose={() => setParams({})} /></div>}
      {(agents.isLoading || perms.isLoading) && <Spinner label="Loading permissions" />}
      {(agents.error || perms.error) && <ErrorNote>{((agents.error || perms.error) as Error).message}</ErrorNote>}
      {perms.data?.permissions.length === 0 && !open && <EmptyState icon={FileCheck2} title="No permissions yet" body="Issue a narrow permission, then press Try verification to see the approve or reject answer." />}
      <div className="grid gap-4">
        {perms.data?.permissions.map((p) => <Card key={p.id} permission={p} agent={byId[p.agentId]} />)}
      </div>
    </>
  );
}
