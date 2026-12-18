import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { ConfirmButton, CopyButton, ErrorNote, Field, inputCls } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { api, type Account } from "../lib/api";

export default function Settings() {
  const { account, token, setAccount } = useSession();
  const [name, setName] = useState(account?.displayName ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null); setError(null);
    try {
      const data = await api<{ user: Account }>("/api/v1/me", { method: "PATCH", token, body: { displayName: name } });
      setAccount(data.user);
      setMsg("Saved");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save."); }
  }

  async function rotate() {
    setError(null); setMsg(null);
    try {
      const data = await api<{ user: Account }>("/api/v1/me/rotate-key", { method: "POST", token });
      setAccount(data.user);
      setMsg("Verification key rotated. Update any product that was using the old key.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not rotate the key."); }
  }

  return (
    <>
      <PageHeader title="Settings" description="This sign-in is the control plane for every agent, permission and verification key on the account." />
      <form onSubmit={save} className="card mb-6 space-y-4 p-5">
        <Field label="Display name" hint="Visible only to you.">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={64} required />
        </Field>
        <div className="flex items-center gap-3">
          <button className="btn-primary">Save</button>
          {msg && <span className="text-sm text-ok">{msg}</span>}
        </div>
        {error && <ErrorNote>{error}</ErrorNote>}
      </form>
      <section className="card space-y-4 p-5">
        <h2 className="text-base font-medium">Owner key</h2>
        <p className="break-all font-mono text-sm">{account?.ownerKey}</p>
        <p className="text-sm leading-relaxed text-muted">Every permission is signed for this key. It identifies the account that can pause or revoke the agents. It is not a password.</p>
        <CopyButton text={account?.ownerKey ?? ""} label="Copy owner key" />
      </section>
      <section className="card mt-5 space-y-4 p-5">
        <h2 className="text-base font-medium">Verification key</h2>
        <p className="break-all font-mono text-sm">{account?.verifyApiKey}</p>
        <p className="text-sm leading-relaxed text-muted">Products send this key when they ask whether an agent may act. Rotating it stops the previous key immediately.</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={account?.verifyApiKey ?? ""} label="Copy verification key" />
          <ConfirmButton label="Rotate verification key" confirmLabel="Rotate now" onConfirm={() => void rotate()} />
        </div>
      </section>
    </>
  );
}
