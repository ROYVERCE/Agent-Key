import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { BadgeCheck, Bot, Check, Code2, EyeOff, FileCheck2, Headset, Hourglass, Landmark, PenLine, Scale, ShieldCheck, ShieldOff, ShoppingBag, Clock, Sparkles, Stethoscope, Undo2 } from "lucide-react";
import HeroArt from "../../components/HeroArt";
import Tilt from "../../components/Tilt";
import Accordion from "../../components/Accordion";
import { CodeBlock } from "../../components/ui";
import { FAQS } from "../faq";
import { useSeo } from "../../hooks/useSeo";
import { metaForPath } from "../../seo/site";

const steps = [
  { icon: Bot, title: "Register", body: "Sign in once. That account owns every agent you create, and it is the only control that can stop them." },
  { icon: PenLine, title: "Authorize", body: "Issue a permission for one action on one resource, with a spending cap and an expiry you choose." },
  { icon: ShieldCheck, title: "Verify", body: "A product calls one endpoint. It answers approved or rejected, and tells you why." },
];

const industries = [
  { icon: Stethoscope, title: "Health tech", sites: "Clinic apps, telehealth portals, EHR tools",
    body: "Let an agent read one patient chart or book one slot, and refuse anything else.",
    check: "read_record on patient-chart · 24 h" },
  { icon: Landmark, title: "Fintech", sites: "Neobanks, payment ops, expense tools",
    body: "Allow a payout request up to a dollar cap that expires within the hour.",
    check: "request_payment on payouts · up to $10 · 1 h" },
  { icon: Headset, title: "Customer support", sites: "Help desks, live chat, ticketing",
    body: "Let an agent read a ticket and draft a reply without touching billing.",
    check: "read_ticket on support-inbox · 1 h" },
  { icon: ShoppingBag, title: "E-commerce", sites: "Storefronts, order management, returns",
    body: "Let an agent issue a refund up to a set amount or track a shipment, but never move payouts.",
    check: "issue_refund on orders · up to $25 · 1 h" },
  { icon: Scale, title: "Legal and HR", sites: "Case management, recruiting, document review",
    body: "Let an agent summarize one matter or one candidate file, never the whole database.",
    check: "read_document on case-file · 24 h" },
  { icon: Code2, title: "Developer platforms", sites: "Internal APIs, CI tools, automation agents",
    body: "Your own API can demand a proof before a coding or automation agent reads a repo, runs a deploy or calls a model.",
    check: "read_data on research-api · no spending" },
];

const snippet = `POST /api/v1/verify
{ "agentId": "agt_…", "action": "read_data",
  "resource": "research-api", "proof": { … } }

→ { "approved": true, "reason": "Valid authorization" }`;

export default function Landing() {
  useSeo(metaForPath("/"));
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "sending" | "joined" | "error">("idle");
  const [waitlistError, setWaitlistError] = useState("");
  async function joinWaitlist(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWaitlistState("sending");
    setWaitlistError("");
    try {
      await api<{ ok: boolean }>("/api/v1/waitlist", { body: { email: waitlistEmail } });
      setWaitlistState("joined");
      setWaitlistEmail("");
    } catch (error) {
      setWaitlistState("error");
      setWaitlistError(error instanceof Error ? error.message : "Could not join the waitlist. Please try again.");
    }
  }
  return (
    <>
      <section className="hero-enter grid items-center gap-10 py-6 lg:grid-cols-[1.05fr_1fr] lg:py-14" aria-labelledby="hero-h">
        <div>
          <h1 id="hero-h" className="text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">Know which AI agent is acting, and exactly what it may do</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Give every agent an identity tied to your sign-in. Grant narrow permissions that expire. Revoke them in one click.
            Health tech, fintech and support products can check the answer with a single API call.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/app" className="btn-primary !min-h-[52px] !px-7 text-base">Launch app</Link>
            <Link to="/how-it-works" className="btn-quiet !min-h-[52px] !px-7 text-base">See how it works</Link>
          </div>
          <p className="mt-6 text-sm text-muted">A normal web account with a free plan. No wallet, no test network, no token.</p>
        </div>

        <div className="stage hero-visual relative lg:mb-16">
          <Tilt max={4}><div className="neo p-3 sm:p-5"><HeroArt /></div></Tilt>
          <div className="depth mt-5 lg:absolute lg:-bottom-16 lg:-left-6 lg:mt-0" style={{ ["--d" as string]: 1.6 }}>
            <Tilt max={8}>
              <div className="glass w-64 rounded-2xl p-4" role="group" aria-label="Example verification result">
                <p className="flex items-center gap-2 text-sm font-semibold"><BadgeCheck size={17} className="text-accent-strong" aria-hidden /> Approved</p>
                <p className="mt-2 text-xs text-muted">Research Assistant</p>
                <p className="font-mono text-xs">read_data on research-api</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><Clock size={13} aria-hidden /> Expires in 23 hours</p>
              </div>
            </Tilt>
          </div>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="steps-h">
        <h2 id="steps-h" className="max-w-2xl text-3xl font-bold sm:text-4xl">From a new agent to a verified action in three steps</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="neo lift p-7">
              <div className="flex items-center justify-between">
                <span className="neo-inset grid h-12 w-12 place-items-center"><s.icon size={22} className="text-accent" aria-hidden /></span>
                <span className="font-display text-3xl font-bold text-line" aria-hidden>{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24" aria-labelledby="who-h">
        <h2 id="who-h" className="max-w-2xl text-3xl font-bold sm:text-4xl">Which sites can use AGENTKEY?</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">Any product that can make an HTTPS request can check an agent key before it lets that agent act. These are the places teams plug it in first.</p>
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {industries.map((item) => (
            <li key={item.title} className="neo lift flex flex-col p-7">
              <div className="flex items-center gap-4">
                <span className="neo-inset grid h-12 w-12 shrink-0 place-items-center"><item.icon size={22} className="text-accent" aria-hidden /></span>
                <div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{item.sites}</p>
                </div>
              </div>
              <p className="mt-4 leading-relaxed text-muted">{item.body}</p>
              <p className="neo-inset mt-5 flex items-center gap-2.5 px-4 py-3 text-xs text-muted">
                <FileCheck2 size={15} className="shrink-0 text-accent-strong" aria-hidden />
                <span className="font-mono">{item.check}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24" aria-labelledby="feat-h">
        <h2 id="feat-h" className="max-w-2xl text-3xl font-bold sm:text-4xl">Built to say no whenever it is unsure</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-6">
          <article className="neo lift p-7 md:col-span-3">
            <Hourglass size={22} className="text-accent" aria-hidden />
            <h3 className="mt-4 text-xl font-semibold">Permissions that expire</h3>
            <p className="mt-2 leading-relaxed text-muted">Every permission names one action, one resource and a deadline. When the time is up, the answer turns to no without anyone lifting a finger.</p>
            <ul className="mt-5 space-y-2.5 text-sm" aria-label="Example permissions">
              {[["read_data on research-api", "24 h", FileCheck2], ["request_payment on payment-api, up to $10", "1 h", FileCheck2]].map(([t, d, Icon]) => {
                const I = Icon as typeof FileCheck2;
                return <li key={t as string} className="neo-inset flex items-center justify-between gap-3 px-4 py-3"><span className="flex items-center gap-2.5"><I size={16} className="text-accent-strong" aria-hidden />{t as string}</span><span className="text-muted">{d as string}</span></li>;
              })}
            </ul>
          </article>
          <article className="neo lift p-7 md:col-span-3">
            <Undo2 size={22} className="text-accent" aria-hidden />
            <h3 className="mt-4 text-xl font-semibold">Stop an agent in one step</h3>
            <p className="mt-2 leading-relaxed text-muted">Revoke a single permission, invalidate everything an agent was ever granted, pause it, or retire it for good. The change is checked on every request.</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {["Revoke one permission", "Invalidate all permissions", "Deactivate or revoke the agent"].map((t) => (
                <li key={t} className="neo-inset flex items-center gap-2.5 px-4 py-3"><ShieldOff size={16} className="text-accent-strong" aria-hidden />{t}</li>
              ))}
            </ul>
          </article>
          <article className="neo lift p-7 md:col-span-2"><BadgeCheck size={22} className="text-accent" aria-hidden /><h3 className="mt-4 text-lg font-semibold">Proof, not promises</h3><p className="mt-2 text-sm leading-relaxed text-muted">Each permission is signed for your owner key. A copied policy without that signature is rejected.</p></article>
          <article className="neo lift p-7 md:col-span-2"><ShieldCheck size={22} className="text-accent" aria-hidden /><h3 className="mt-4 text-lg font-semibold">Fails closed</h3><p className="mt-2 text-sm leading-relaxed text-muted">If a check cannot finish, the answer is rejected. Never approved by default.</p></article>
          <article className="neo lift p-7 md:col-span-2"><EyeOff size={22} className="text-accent" aria-hidden /><h3 className="mt-4 text-lg font-semibold">One control plane</h3><p className="mt-2 text-sm leading-relaxed text-muted">Your password stays on the sign-in. Products only receive the verification key you choose to share.</p></article>
          <article className="neo p-7 md:col-span-6">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <Code2 size={22} className="text-accent" aria-hidden />
                <h3 className="mt-4 text-xl font-semibold">One call for developers</h3>
                <p className="mt-2 leading-relaxed text-muted">Add a single request before your product lets an agent act. The same call works for a clinic, a bank, or your own API.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/docs" className="btn-primary">Read the API docs</Link>
                  <Link to="/how-it-works" className="btn-quiet">Read the full flow</Link>
                </div>
              </div>
              <CodeBlock label="Verification request" code={snippet} />
            </div>
          </article>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="price-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="price-h" className="max-w-2xl text-3xl font-bold sm:text-4xl">Free to try, cheap to grow</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted">Start on the Free plan with 2 agents and 1,000 checks a month. When you need more, Starter is $10 a month, about half of ChatGPT Plus.</p>
          </div>
          <Link to="/pricing" className="btn-quiet">Full pricing</Link>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { name: "Free", price: "$0", note: "forever", lines: ["2 agents", "10 active permissions", "1,000 checks a month"], hot: false },
            { name: "Starter", price: "$10", note: "per month", lines: ["10 agents", "100 active permissions", "25,000 checks a month"], hot: true },
            { name: "Pro", price: "$25", note: "per month", lines: ["50 agents", "1,000 active permissions", "250,000 checks a month"], hot: false },
          ].map((p) => (
            <li key={p.name} className={`lift flex flex-col p-7 ${p.hot ? "neo ring-2 ring-accent" : "neo"}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{p.name}</h3>
                {p.hot && <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/15 px-2.5 py-1 text-xs text-accent-strong"><Sparkles size={12} aria-hidden /> Half of ChatGPT Plus</span>}
              </div>
              <p className="mt-4 flex items-baseline gap-2"><span className="font-display text-4xl font-bold">{p.price}</span><span className="text-sm text-muted">{p.note}</span></p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-muted">
                {p.lines.map((line) => <li key={line} className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />{line}</li>)}
              </ul>
              <Link to="/pricing" className={p.hot ? "btn-primary mt-6" : "btn-quiet mt-6"}>See what is included</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24" aria-labelledby="faq-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="faq-h" className="text-3xl font-bold sm:text-4xl">Common questions</h2>
          <Link to="/faq" className="btn-quiet">All questions</Link>
        </div>
        <div className="mt-8 max-w-3xl"><Accordion items={FAQS.slice(0, 4)} idPrefix="home-faq" /></div>
      </section>

      <section id="waitlist" className="neo mt-24 p-6 sm:p-10" aria-labelledby="waitlist-h">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-accent-strong">Early access</p>
          <h2 id="waitlist-h" className="mt-3 text-3xl font-bold sm:text-4xl">Be first to try AGENTKEY</h2>
          <p className="mt-3 leading-relaxed text-muted">Join the waitlist for product updates and early access. One email is enough.</p>
          {waitlistState === "joined" ? (
            <div className="neo-inset mx-auto mt-7 max-w-lg rounded-2xl px-5 py-4 text-sm font-medium text-accent-strong" role="status">
              You’re on the waitlist. We’ll be in touch when early access is ready.
            </div>
          ) : (
            <form onSubmit={joinWaitlist} className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="waitlist-email">Email address</label>
              <input id="waitlist-email" className="field min-w-0 flex-1" type="email" required maxLength={120}
                autoComplete="email" placeholder="you@example.com" value={waitlistEmail}
                onChange={(event) => setWaitlistEmail(event.target.value)} />
              <button className="btn-primary shrink-0" type="submit" disabled={waitlistState === "sending"}>
                {waitlistState === "sending" ? "Joining…" : "Join the waitlist"}
              </button>
            </form>
          )}
          {waitlistState === "error" && <p className="mt-3 text-sm text-red-300" role="alert">{waitlistError}</p>}
        </div>
      </section>

      <section className="glass mt-24 rounded-3xl p-8 text-center sm:p-14" aria-labelledby="cta-h">
        <h2 id="cta-h" className="mx-auto max-w-2xl text-3xl font-bold sm:text-4xl">Give your first agent an identity today</h2>
        <p className="mx-auto mt-4 max-w-xl text-muted">Create an account, register an agent and issue a permission. Then press Try verification and watch it approve or reject.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/app" className="btn-primary !min-h-[52px] !px-8 text-base">Launch app</Link>
          <Link to="/contact" className="btn-quiet !min-h-[52px] !px-8 text-base">Talk to us</Link>
        </div>
      </section>
    </>
  );
}
