import PageHeader from "../components/PageHeader";
import { CodeBlock, CopyButton } from "../components/ui";
import { useSession } from "../hooks/useSession";
import { API_ORIGIN } from "../lib/api";

export default function DeveloperApi() {
  const { account } = useSession();
  const key = account?.verifyApiKey ?? "ak_live_…";
  const curl = `curl -X POST ${API_ORIGIN}/api/v1/verify \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${key}" \\
  -d '{
    "requestId": "req-2f9c1a77e0b34d5c",
    "agentId": "agt_…",
    "action": "read_record",
    "resource": "patient-chart",
    "proof": "<proof copied from Permissions>"
  }'`;

  const ts = `const res = await fetch("${API_ORIGIN}/api/v1/verify", {
  method: "POST",
  headers: { "content-type": "application/json", "x-api-key": process.env.AGENTKEY_API_KEY },
  body: JSON.stringify({
    requestId: crypto.randomUUID(),
    agentId, action: "read_record", resource: "patient-chart",
    proof,
  }),
});
const result = await res.json();
if (!result.approved) throw new Error(result.reason);`;

  return (
    <>
      <PageHeader title="Developer API" description="A health app, a bank, or any other product asks this before it lets your agent act." />
      <div className="space-y-6">
        <section className="card p-5">
          <h2 className="text-base font-medium">How a product uses it</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The agent carries the proof from the Permissions page. The product sends that proof with the action and resource it is about to allow.
            AGENTKEY checks the signature, the expiry, the spending cap, and whether you paused, superseded or revoked the agent. If a check fails, the answer is no.
          </p>
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-base font-medium">Your verification key</h2>
          <p className="break-all font-mono text-sm">{key}</p>
          <CopyButton text={key} label="Copy key" />
          <p className="text-sm text-muted">Send it as <span className="font-mono">x-api-key</span> from the product’s server, never from a browser. Rotate it in Settings if it leaks. Your key is saved with your account so you can copy it again.</p>
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-base font-medium">Endpoint</h2>
          <p className="font-mono text-sm"><span className="text-accent-strong">POST</span> {API_ORIGIN}/api/v1/verify</p>
          <p className="text-sm leading-relaxed text-muted">
            Status codes: <span className="font-mono">200</span> approved, <span className="font-mono">403</span> rejected,{" "}
            <span className="font-mono">400</span> malformed, <span className="font-mono">401</span> bad API key.
          </p>
          <CodeBlock label="curl" code={curl} />
          <CodeBlock label="TypeScript" code={ts} />
        </section>
      </div>
    </>
  );
}
