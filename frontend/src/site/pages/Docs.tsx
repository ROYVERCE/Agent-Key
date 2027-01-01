import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Bot, CheckCircle2, KeyRound, Server, ShieldAlert, UserRound } from "lucide-react";
import { CodeBlock } from "../../components/ui";
import { useSeo } from "../../hooks/useSeo";
import { metaForPath } from "../../seo/site";

const toc = [
  ["overview", "Plain-language overview"],
  ["quickstart", "Quickstart"],
  ["verify", "Verify endpoint"],
  ["status", "Status codes and reasons"],
  ["endpoints", "All endpoints"],
  ["integration", "Server-side example"],
  ["errors", "Fail-closed rules"],
];

const requestFields: [string, string, string][] = [
  ["requestId", "string, 8 to 128 characters", "Required. A fresh unique id for this attempt, such as a UUID. Sending an id that was already approved is rejected as a replay."],
  ["agentId", "string, starts with agt_", "Required. The agent that wants to act."],
  ["action", "string, up to 80 characters", "Required. The single action being attempted, for example read_record or request_payment."],
  ["resource", "string, up to 80 characters", "Required. The thing the action targets, for example patient-chart or payouts."],
  ["amountUsd", "number, optional", "Required only when the permission has a spending cap. The amount is compared with the cap, for example 25 against a $10 cap is rejected."],
  ["proof", "string, 20 to 8000 characters", "Required. The signed proof shown on the Permissions page for that permission."],
];

const statusRows: [string, string, string][] = [
  ["200", "Valid authorization", "Approved. The agent may do that one action on that one resource."],
  ["400", "Malformed request", "The body is not valid JSON or a required field is missing or has the wrong shape."],
  ["401", "Missing API key", "No x-api-key header was sent."],
  ["401", "Invalid API key", "The x-api-key does not belong to any account. It may have been rotated."],
  ["403", "Invalid signature", "The proof was altered, made up, or made for a different account."],
  ["403", "Proof belongs to a different agent", "The proof was issued for another agentId than the one in the request."],
  ["403", "Agent not registered", "No agent with that id exists on the account that owns the API key."],
  ["403", "Agent revoked", "The owner retired this agent permanently."],
  ["403", "Agent inactive", "The owner paused this agent."],
  ["403", "Permission not found", "The permission inside the proof does not exist on this account."],
  ["403", "Proof does not match permission", "The proof's details differ from the stored permission, for example the action, resource, expiry, version, cap or owner key."],
  ["403", "Authorization revoked", "The owner revoked this permission."],
  ["403", "Authorization version superseded", "The agent was updated or all its permissions were invalidated, so old permissions no longer count."],
  ["403", "Action not permitted by policy", "The request asks for a different action than the permission allows."],
  ["403", "Resource not permitted by policy", "The request asks for a different resource than the permission allows."],
  ["403", "Authorization expired", "The expiry time on the permission has passed."],
  ["403", "Spending limit exceeded", "amountUsd is higher than the permission's spending cap."],
  ["403", "Replay detected: requestId already used", "This requestId was already approved once. Send a new requestId for each attempt."],
  ["503", "Verification unavailable", "The server could not complete the check. Treat this as a rejection."],
];

const endpointRows: [string, string, string, string][] = [
  ["GET", "/health", "None", "Returns { \"ok\": true, \"mode\": \"web2\" }. Useful to check the API is awake."],
  ["POST", "/api/v1/auth/signup", "None", "Body: email, password (at least 8 characters), optional displayName. Creates one owner account and returns a session token."],
  ["POST", "/api/v1/auth/signin", "None", "Body: email, password. Returns a session token."],
  ["POST", "/api/v1/auth/demo", "None", "Creates a throwaway workspace with two agents, two permissions and two logs. Returns a session token."],
  ["POST", "/api/v1/auth/firebase", "Firebase ID token", "Exchanges a verified Firebase email, Google or GitHub sign-in for an AGENTKEY session token."],
  ["POST", "/api/v1/waitlist", "None", "Adds a valid email address to the early-access waitlist. Duplicate addresses do not create duplicate entries."],
  ["POST", "/api/v1/auth/signout", "Bearer token", "Ends the current session."],
  ["GET / PATCH", "/api/v1/me", "Bearer token", "Reads the account, or changes displayName."],
  ["POST", "/api/v1/me/rotate-key", "Bearer token", "Replaces the verification API key. Any old key stops working immediately."],
  ["GET / POST", "/api/v1/agents", "Bearer token", "Lists your agents, or registers a new one with name and optional description."],
  ["PATCH", "/api/v1/agents/:id", "Bearer token", "Changes name, description or status (active or inactive)."],
  ["POST", "/api/v1/agents/:id/invalidate", "Bearer token", "Bumps the agent version so every permission issued for it before now is superseded."],
  ["POST", "/api/v1/agents/:id/revoke", "Bearer token", "Retires the agent permanently. It cannot be un-revoked."],
  ["GET / POST", "/api/v1/permissions", "Bearer token", "Lists permissions, or issues one. Body: agentId, name, action, resource, spendingLimitUsd (number or null), expirySeconds (60 to 31536000)."],
  ["POST", "/api/v1/permissions/:id/revoke", "Bearer token", "Revokes one permission immediately."],
  ["GET", "/api/v1/logs", "Bearer token", "Returns the 100 most recent verification results for your account."],
  ["POST", "/api/v1/verify", "x-api-key", "The check a product calls before letting an agent act. See the sections above."],
  ["POST", "/api/v1/contact", "None", "Body: name, email, message. Sends a message to the AGENTKEY team."],
];

const curlExample = `curl -X POST https://YOUR-SITE.vercel.app/api/v1/verify \\
  -H "content-type: application/json" \\
  -H "x-api-key: ak_live_your_verification_key" \\
  -d '{
    "requestId": "req-2f9c1a77e0b34d5c",
    "agentId": "agt_your_agent_id",
    "action": "read_record",
    "resource": "patient-chart",
    "proof": "proof_copied_from_permissions_page"
  }'`;

const approvedExample = `HTTP 200
{
  "approved": true,
  "reason": "Valid authorization",
  "agentId": "agt_your_agent_id",
  "action": "read_record",
  "expiresAt": 1767225600
}`;

const rejectedExample = `HTTP 403
{
  "approved": false,
  "reason": "Spending limit exceeded",
  "agentId": "agt_your_agent_id",
  "action": "request_payment"
}`;

const tsExample = `const AGENTKEY_URL = process.env.AGENTKEY_URL!;      // e.g. https://YOUR-SITE.vercel.app
const AGENTKEY_KEY = process.env.AGENTKEY_API_KEY!;   // your ak_live_... verification key

export async function mayAgentAct(input: {
  agentId: string; action: string; resource: string; proof: string; amountUsd?: number;
}) {
  try {
    const res = await fetch(AGENTKEY_URL + "/api/v1/verify", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": AGENTKEY_KEY },
      body: JSON.stringify({ requestId: crypto.randomUUID(), ...input }),
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    if (res.ok && data.approved === true) return { ok: true as const };
    return { ok: false as const, reason: data.reason ?? "Rejected (" + res.status + ")" };
  } catch {
    return { ok: false as const, reason: "AGENTKEY unreachable" };
  }
}

// In your product, before the agent acts:
const check = await mayAgentAct({ agentId, action, resource, proof });
if (!check.ok) return deny(check.reason);`;

function Table({ head, rows, caption }: { head: string[]; rows: (string | JSX.Element)[][]; caption: string }) {
  return (
    <div className="neo-inset overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            {head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0 align-top">
              {row.map((cell, j) => <td key={j} className="px-4 py-3 leading-relaxed">{typeof cell === "string" ? (j === 0 ? <span className="font-mono text-xs text-accent-strong">{cell}</span> : cell) : cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Docs() {
  useSeo(metaForPath("/docs"));
  return (
    <>
      <header className="max-w-3xl">
        <p className="neo-inset inline-flex items-center gap-2 px-4 py-1.5 text-xs text-muted"><KeyRound size={14} className="text-accent-strong" aria-hidden /> Public API documentation</p>
        <h1 className="mt-6 text-4xl font-bold sm:text-5xl">API documentation</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          Everything a developer needs to check whether an AI agent is allowed to act, in one POST request.
          No SDK, no wallet, no blockchain. If you have never used an API before, start with the plain-language overview below.
        </p>
        <nav aria-label="On this page" className="mt-7 flex flex-wrap gap-2">
          {toc.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="btn-quiet !min-h-[36px] !px-3 !py-1 text-xs">{label}</a>
          ))}
        </nav>
      </header>

      <div className="mt-12 space-y-16">
        <section id="overview" aria-labelledby="overview-h" className="scroll-mt-28">
          <h2 id="overview-h" className="text-3xl font-bold">AGENTKEY in plain English</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            Think of a building with a front desk. The owner of the building signs every visitor in. Each visitor gets a paper badge
            that says which room they may enter and when the badge expires. A guard at every door looks at the badge before letting the visitor through.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3" aria-label="The three parts">
            {[
              [UserRound, "You are the owner", "You sign in once with email and password, Google or GitHub. That account is the only thing that can register agents, hand out badges and take them back."],
              [Bot, "Your AI agent is the visitor", "Each agent gets an ID and a cut-out badge, called a proof. The badge is signed by AGENTKEY and names one action, one resource and an expiry."],
              [Server, "The product is the guard", "Before a clinic app, bank or storefront lets the agent act, it sends the badge to AGENTKEY and asks: is this allowed right now?"],
            ].map(([I, t, d]) => {
              const Icon = I as typeof Bot;
              return (
                <div key={t as string} className="neo p-6">
                  <span className="neo-inset grid h-12 w-12 place-items-center"><Icon size={22} className="text-accent" aria-hidden /></span>
                  <h3 className="mt-4 text-lg font-semibold">{t as string}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{d as string}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-5 max-w-3xl leading-relaxed text-muted">
            AGENTKEY answers one question and nothing else: <strong className="text-fg">may this agent do this action on this resource right now?</strong>{" "}
            The answer is always a clear yes or no with a reason. If AGENTKEY cannot decide, the answer is no.
          </p>
        </section>

        <section id="quickstart" aria-labelledby="quickstart-h" className="scroll-mt-28">
          <h2 id="quickstart-h" className="text-3xl font-bold">Quickstart</h2>
          <ol className="mt-6 space-y-4">
            {[
              ["Open the app", <>Go to <Link to="/app" className="text-accent-strong underline underline-offset-2">Launch app</Link> and either create an account or press <em>Explore the demo workspace</em> for a ready-made example.</>, "1"],
              ["Register an agent", "Open My Agents and give the agent a name, for example Chart reader. AGENTKEY creates an agentId starting with agt_.", "2"],
              ["Issue a permission", "Open Permissions. Choose the agent, one action (read_record), one resource (patient-chart), an expiry and an optional spending cap. The page produces a long proof string.", "3"],
              ["Find your verification key", "Open Developer API in the dashboard. Copy your ak_live_... key. Keep it on your server and never put it in a browser or mobile app.", "4"],
              ["Call the verify endpoint", "Send the key, the agentId, the action, the resource and the proof. Read approved and reason from the answer. Reuse the same body shape shown below.", "5"],
            ].map(([t, d, n], i) => (
              <li key={i} className="neo grid gap-4 p-5 sm:grid-cols-[3rem_1fr]">
                <span className="neo-inset grid h-11 w-11 place-items-center font-display text-lg font-bold text-accent" aria-hidden>{n as string}</span>
                <div><h3 className="text-lg font-semibold">{t as string}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted">{d as ReactNode}</p></div>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <CodeBlock label="Try it from a terminal" code={curlExample} />
          </div>
          <p className="mt-3 text-sm text-muted">Replace YOUR-SITE.vercel.app with your live address, and paste the real values from your dashboard. Every approved requestId can only be used once.</p>
        </section>

        <section id="verify" aria-labelledby="verify-h" className="scroll-mt-28">
          <h2 id="verify-h" className="text-3xl font-bold">POST /api/v1/verify</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">This is the only endpoint your product needs. Send it from your server before the agent is allowed to do something.</p>
          <h3 className="mt-8 text-xl font-semibold">Headers</h3>
          <div className="mt-4">
            <Table
              caption="Request headers"
              head={["Header", "Value"]}
              rows={[
                ["x-api-key", <>Your verification key, starting with <span className="font-mono text-xs">ak_live_</span>. Found on the Developer API page inside the dashboard.</>],
                ["content-type", <>Must be <span className="font-mono text-xs">application/json</span>.</>],
              ]}
            />
          </div>
          <h3 className="mt-8 text-xl font-semibold">Request body</h3>
          <div className="mt-4">
            <Table caption="Request body fields" head={["Field", "Type", "What it means"]} rows={requestFields.map(([f, t, d]) => [f, t, d])} />
          </div>
          <h3 className="mt-8 text-xl font-semibold">Response body</h3>
          <div className="mt-4">
            <Table
              caption="Response body fields"
              head={["Field", "Type", "What it means"]}
              rows={[
                ["approved", "boolean", "The answer. Only true means yes."],
                ["reason", "string", "A short explanation such as Valid authorization or Authorization expired."],
                ["agentId", "string, sometimes", "Echoed back when the request was well formed."],
                ["action", "string, sometimes", "Echoed back when the request was well formed."],
                ["expiresAt", "number, approved only", "Unix time in seconds when the permission stops being valid."],
              ]}
            />
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ok"><CheckCircle2 size={16} className="text-accent-strong" aria-hidden /> Approved example</p>
              <CodeBlock label="200 OK" code={approvedExample} />
            </div>
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><ShieldAlert size={16} className="text-accent-strong" aria-hidden /> Rejected example</p>
              <CodeBlock label="403 Forbidden" code={rejectedExample} />
            </div>
          </div>
        </section>

        <section id="status" aria-labelledby="status-h" className="scroll-mt-28">
          <h2 id="status-h" className="text-3xl font-bold">Status codes and rejection reasons</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            The first failing check stops the request. The table lists every status and reason the endpoint can return, so you can handle each one.
          </p>
          <div className="mt-4">
            <Table caption="Verification status codes and reasons" head={["Status", "Reason", "Meaning"]} rows={statusRows.map(([s, r, m]) => [s, r, m])} />
          </div>
        </section>

        <section id="endpoints" aria-labelledby="endpoints-h" className="scroll-mt-28">
          <h2 id="endpoints-h" className="text-3xl font-bold">All endpoints</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            The dashboard uses these same endpoints. Requests marked <em>Bearer token</em> need the session token returned by signup, signin or demo in an{" "}
            <span className="font-mono text-xs">authorization: Bearer …</span> header. The verify endpoint uses <span className="font-mono text-xs">x-api-key</span> instead.
          </p>
          <div className="mt-4">
            <Table caption="All AGENTKEY API endpoints" head={["Method", "Path", "Auth", "What it does"]} rows={endpointRows.map(([m, p, a, d]) => [m, p, a, d])} />
          </div>
        </section>

        <section id="integration" aria-labelledby="integration-h" className="scroll-mt-28">
          <h2 id="integration-h" className="text-3xl font-bold">Server-side example</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            A small helper you can drop into a Node.js product. It generates a fresh requestId for every attempt, times out after five seconds,
            and treats every outcome except an explicit approval as a rejection.
          </p>
          <div className="mt-5">
            <CodeBlock label="TypeScript (server, Node 18+)" code={tsExample} />
          </div>
        </section>

        <section id="errors" aria-labelledby="errors-h" className="scroll-mt-28">
          <h2 id="errors-h" className="text-3xl font-bold">Fail-closed rules</h2>
          <div className="neo mt-5 p-6 sm:p-7">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
              <div>
                <h3 className="text-lg font-semibold">Treat only approved: true as a yes</h3>
                <p className="mt-2 leading-relaxed text-muted">Your product should allow the action only when the HTTP status is 200 and the JSON body has approved equal to true. Everything else is a no.</p>
              </div>
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                "Network error or timeout: reject, or ask the agent to retry later with a new requestId.",
                "HTTP 400, 401, 403 or 503: reject and show reason to the agent or to the owner.",
                "A response that is not JSON: reject. Do not guess.",
                "Reuse of a requestId is rejected as a replay. Always send a new id per attempt.",
                "When AGENTKEY itself cannot finish a check it returns 503 Verification unavailable, never an approval.",
              ].map((line) => (
                <li key={line} className="neo-inset flex items-start gap-2.5 px-4 py-3 text-muted"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden /><span>{line}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="glass rounded-3xl p-8 text-center sm:p-12" aria-labelledby="docs-cta-h">
          <h2 id="docs-cta-h" className="text-3xl font-bold">Ready to make your first check?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">Open the demo workspace to see the whole flow, or read the plans if you need more agents and checks.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/app" className="btn-primary">Launch app <ArrowRight size={16} aria-hidden /></Link>
            <Link to="/pricing" className="btn-quiet">See pricing</Link>
            <Link to="/how-it-works" className="btn-quiet">How it works</Link>
          </div>
        </section>
      </div>
    </>
  );
}
