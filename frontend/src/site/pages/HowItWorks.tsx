import { Link } from "react-router-dom";
import { Bot, Database, KeyRound, Lightbulb, PenLine, Server, UserRound } from "lucide-react";
import { useSeo } from "../../hooks/useSeo";
import { metaForPath } from "../../seo/site";

const lifecycle = [
  ["Create your sign-in", "Email and password create one owner account. Every agent you add is controlled by that account, and the account receives a unique owner key."],
  ["Register the agent", "You choose a name and description. AGENTKEY gives the agent an ID that belongs only to your account."],
  ["Issue a permission", "You pick the agent, one action, one resource, an expiry and an optional spending cap. The account signs a proof for that exact permission."],
  ["Hand the proof to the agent", "Copy the proof from the dashboard. The agent shows it when it wants to act. The proof is useless for a different action or resource."],
  ["Let a product check it", "The product sends the proof to the verification API with the action and resource it is about to allow, and gets approved or rejected."],
  ["Change your mind any time", "Revoke one permission, invalidate every permission of an agent, pause the agent, or retire it. The next check reflects it."],
];

const checks = [
  "The request has not been approved before (no replays).",
  "The proof belongs to the agent being asked about.",
  "The signature matches the owner key on your account.",
  "The requested action and resource match the permission.",
  "The permission has not expired and the amount is within the cap.",
  "The agent is still active, and the permission was not revoked or replaced.",
];

const analogy = [
  [UserRound, "You are the building owner", "You sign in once. Only you can hand out badges, and only you can take them back."],
  [Bot, "Your agent is the visitor", "The AI you built wants to enter a room, such as a patient chart or a payout page. It carries a badge that says exactly which room and until when."],
  [Server, "The product is the guard", "Before letting the visitor in, the guard asks AGENTKEY: is this badge real, for this room, and still valid right now?"],
  [KeyRound, "AGENTKEY is the front desk", "It signed the badge, so it can check the signature in a moment. It never stores your password in the badge and it never needs to know what the agent is doing inside the room."],
];

export default function HowItWorks() {
  useSeo(metaForPath("/how-it-works"));
  return (
    <>
      <header className="max-w-3xl">
        <h1 className="text-4xl font-bold sm:text-5xl">How AGENTKEY works</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">Three parties are involved: the owner who signs in and controls the agents, the agent that wants to act, and the product that decides whether to let it. AGENTKEY gives that product a clear answer.</p>
      </header>

      <section className="mt-12" aria-labelledby="analogy-h">
        <div className="neo p-7 sm:p-9">
          <h2 id="analogy-h" className="flex items-center gap-2.5 text-2xl font-bold"><Lightbulb size={22} className="text-accent" aria-hidden /> If APIs are new to you, start here</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">
            Imagine a building with a front desk and guards at every door. Instead of people, the visitor is an AI agent and the rooms are things like a patient chart, a payout button or a support inbox.
          </p>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {analogy.map(([I, t, d]) => {
              const Icon = I as typeof Bot;
              return (
                <div key={t as string} className="neo-inset p-5">
                  <h3 className="flex items-center gap-2.5 text-lg font-semibold"><Icon size={19} className="text-accent-strong" aria-hidden /> {t as string}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{d as string}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">
            In one sentence: you sign a badge for your agent, a product shows that badge to AGENTKEY, and AGENTKEY answers yes or no. When you want the agent to stop, you take the badge away and the next answer is no.
          </p>
        </div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-3" aria-label="The three parties">
        {[[UserRound, "Owner", "Signs in once. Registers agents, issues permissions and can revoke them at any time."], [Bot, "Agent", "The AI that wants to act. It carries a signed proof of what it is allowed to do."], [Server, "Product", "A clinic app, a neobank, a help desk, a storefront or your own API. It asks AGENTKEY before letting the agent proceed."]].map(([I, t, d]) => {
          const Icon = I as typeof Bot;
          return <div key={t as string} className="neo p-7"><span className="neo-inset grid h-12 w-12 place-items-center"><Icon size={22} className="text-accent" aria-hidden /></span><h2 className="mt-5 text-xl font-semibold">{t as string}</h2><p className="mt-2 leading-relaxed text-muted">{d as string}</p></div>;
        })}
      </section>

      <section className="mt-20" aria-labelledby="life-h">
        <h2 id="life-h" className="text-3xl font-bold">The life of a permission</h2>
        <ol className="mt-8 space-y-5">
          {lifecycle.map(([t, d], i) => (
            <li key={t} className="neo grid gap-4 p-6 sm:grid-cols-[3.5rem_1fr]">
              <span className="neo-inset grid h-12 w-12 place-items-center font-display text-lg font-bold text-accent" aria-hidden>{i + 1}</span>
              <div><h3 className="text-lg font-semibold"><span className="sr-only">Step {i + 1}: </span>{t}</h3><p className="mt-1.5 leading-relaxed text-muted">{d}</p></div>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-muted">Prefer the developer view? The <Link to="/docs" className="text-accent-strong underline underline-offset-2">API documentation</Link> shows the exact request, response and every rejection reason.</p>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-2" aria-labelledby="check-h">
        <div>
          <h2 id="check-h" className="text-3xl font-bold">What happens on every check</h2>
          <p className="mt-3 leading-relaxed text-muted">The first failing step ends the check with a rejection. If the service cannot finish the check, the answer is also a rejection.</p>
          <ol className="mt-6 space-y-3">{checks.map((c, i) => <li key={c} className="neo-inset flex gap-3 px-4 py-3 text-sm"><span className="font-display font-bold text-accent" aria-hidden>{i + 1}</span>{c}</li>)}</ol>
        </div>
        <div>
          <h2 className="text-3xl font-bold">Where your data lives</h2>
          <div className="mt-6 space-y-5">
            <div className="neo p-6"><h3 className="flex items-center gap-2.5 font-semibold"><KeyRound size={18} className="text-accent" aria-hidden /> On your account</h3><p className="mt-2 text-sm leading-relaxed text-muted">Your email, owner key and verification key. The owner key is what every permission is signed for. The verification key is what a product sends when it asks.</p></div>
            <div className="neo p-6"><h3 className="flex items-center gap-2.5 font-semibold"><Database size={18} className="text-accent" aria-hidden /> With the service</h3><p className="mt-2 text-sm leading-relaxed text-muted">Agent names, permissions and verification logs, kept in a managed Redis database used by the AGENTKEY API on Vercel. Each account can only see its own records.</p></div>
            <div className="neo p-6"><h3 className="flex items-center gap-2.5 font-semibold"><PenLine size={18} className="text-accent" aria-hidden /> Kept for signing only</h3><p className="mt-2 text-sm leading-relaxed text-muted">The signing secret that produces proofs. It never appears in the dashboard or in an API response.</p></div>
          </div>
        </div>
      </section>

      <section className="mt-20 grid gap-5 md:grid-cols-2" aria-label="Plan and developer links">
        <div className="neo p-7">
          <h2 className="text-xl font-bold">What does it cost?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Start free with 2 agents and 1,000 checks a month. Starter is $10 a month and Pro is $25 a month, about half of ChatGPT Plus.</p>
          <Link to="/pricing" className="btn-quiet mt-5">See pricing</Link>
        </div>
        <div className="neo p-7">
          <h2 className="text-xl font-bold">Built a product that calls APIs?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">One POST request with your verification key, the action and the proof returns approved or rejected with a reason.</p>
          <Link to="/docs" className="btn-quiet mt-5">Read the API docs</Link>
        </div>
      </section>

      <section className="glass mt-20 rounded-3xl p-8 text-center sm:p-12">
        <h2 className="text-3xl font-bold">See an approval in a few minutes</h2>
        <p className="mx-auto mt-3 max-w-lg text-muted">Create an account, issue one permission, and run Try verification.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-4"><Link to="/app" className="btn-primary">Launch app</Link><Link to="/faq" className="btn-quiet">Read the FAQ</Link><Link to="/contact" className="btn-quiet">Talk to us</Link></div>
      </section>
    </>
  );
}
