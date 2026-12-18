import { Link } from "react-router-dom";
import { ArrowRight, Check, CreditCard, HelpCircle, Mail, MessageCircle, Rocket, Sparkles } from "lucide-react";
import { useSeo } from "../../hooks/useSeo";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK, metaForPath } from "../../seo/site";

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    tagline: "See the whole flow working with your own agents.",
    icon: Sparkles,
    highlight: false,
    features: [
      "1 owner account (one sign-in controls every agent)",
      "Up to 2 agents",
      "Up to 10 active permissions",
      "1,000 verification checks per month",
      "Expiring permissions, spending caps and replay protection",
      "Verification logs for the last 100 checks",
      "Email support",
    ],
    cta: { label: "Start free", to: "/app" },
  },
  {
    name: "Starter",
    price: "$10",
    period: "per month",
    tagline: "About half the price of ChatGPT Plus for your agent controls.",
    icon: Rocket,
    highlight: true,
    features: [
      "Everything in Free",
      "Up to 10 agents",
      "Up to 100 active permissions",
      "25,000 verification checks per month",
      "Priority email support",
      "Help connecting your first product",
    ],
    cta: { label: "Request Starter", href: `mailto:${CONTACT_EMAIL}?subject=AGENTKEY%20Starter%20plan`, icon: Mail },
  },
  {
    name: "Pro",
    price: "$25",
    period: "per month",
    tagline: "For products running many agents and thousands of daily checks.",
    icon: CreditCard,
    highlight: false,
    features: [
      "Everything in Starter",
      "Up to 50 agents",
      "Up to 1,000 active permissions",
      "250,000 verification checks per month",
      "WhatsApp priority support",
      "Onboarding call to wire AGENTKEY into your product",
    ],
    cta: { label: "Request Pro", href: WHATSAPP_LINK, external: true, icon: MessageCircle },
  },
];

const included = [
  "One owner sign-in that controls every agent",
  "Permissions that expire on a timer you choose",
  "Optional spending caps, such as $10 per payout request",
  "One-click revoke, pause, invalidate or retire an agent",
  "Fail-closed verification API: if a check cannot finish, the answer is no",
  "Proofs signed for your owner key, so copied policies are useless",
];

const questions = [
  { q: "Do I also have to pay OpenAI or another AI company?",
    a: "No. AGENTKEY does not sell or run AI models. Whatever you already use to power your agent is separate. AGENTKEY is the control panel and the check that your product calls before the agent acts." },
  { q: "Why is this cheaper than ChatGPT Plus?",
    a: "Our Starter plan is $10 a month, about half of ChatGPT Plus at $20 a month. We only do one job: decide whether an agent is allowed to act, and keep a log of the answer. Small, focused work keeps the price low." },
  { q: "How do I pay for Starter or Pro right now?",
    a: "AGENTKEY is in early access, so card payments are not connected to the site yet. Email us or send a WhatsApp message and we will activate your plan by hand and send you a simple invoice. You will never be charged automatically." },
  { q: "What happens if I go over a limit?",
    a: "Nothing breaks silently. During early access limits are applied by hand rather than blocked automatically. We will contact you before anything changes, and you can move up or down a plan at any time." },
];

export default function Pricing() {
  useSeo(metaForPath("/pricing"));
  return (
    <>
      <header className="mx-auto max-w-3xl text-center">
        <p className="neo-inset mx-auto inline-flex items-center gap-2 px-4 py-1.5 text-xs text-muted">
          <Sparkles size={14} className="text-accent-strong" aria-hidden /> Free plan available today
        </p>
        <h1 className="mt-6 text-4xl font-bold sm:text-5xl">Simple pricing that starts free</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          One account controls every AI agent you register. Pick a small plan when you are ready for more agents and checks.
          Paid plans cost a fraction of a typical AI subscription, and the Free plan never asks for a card.
        </p>
      </header>

      <section className="mt-12 grid gap-6 lg:grid-cols-3" aria-label="Plans">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          const ctaCls = tier.highlight ? "btn-primary w-full" : "btn-quiet w-full";
          return (
            <article key={tier.name} className={`lift flex flex-col p-7 ${tier.highlight ? "neo ring-2 ring-accent" : "neo"}`} aria-labelledby={`plan-${tier.name.toLowerCase()}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="neo-inset grid h-12 w-12 place-items-center"><Icon size={22} className="text-accent" aria-hidden /></span>
                {tier.highlight && <span className="rounded-full border border-accent/50 bg-accent/15 px-3 py-1 text-xs font-medium text-accent-strong">Most popular</span>}
              </div>
              <h2 id={`plan-${tier.name.toLowerCase()}`} className="mt-5 text-xl font-semibold">{tier.name}</h2>
              <p className="mt-1 text-sm text-muted">{tier.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold">{tier.price}</span>
                <span className="text-sm text-muted">{tier.period}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden /><span>{f}</span></li>
                ))}
              </ul>
              <div className="mt-8">
                {"to" in tier.cta && tier.cta.to ? (
                  <Link to={tier.cta.to} className={ctaCls}>{tier.cta.label} <ArrowRight size={16} aria-hidden /></Link>
                ) : tier.cta.external ? (
                  <a href={tier.cta.href} target="_blank" rel="noopener noreferrer" className={ctaCls}>
                    {tier.cta.icon && <tier.cta.icon size={16} aria-hidden />} {tier.cta.label}
                  </a>
                ) : (
                  <a href={tier.cta.href} className={ctaCls}>
                    {tier.cta.icon && <tier.cta.icon size={16} aria-hidden />} {tier.cta.label}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <section className="glass mt-10 rounded-2xl p-6 sm:p-7" aria-labelledby="early-h">
        <h2 id="early-h" className="flex items-center gap-2.5 text-lg font-semibold"><HelpCircle size={19} className="text-accent-strong" aria-hidden /> Early access: how paying works today</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">
          The Free plan works right now with no payment details. Starter and Pro are switched on by hand: message us on WhatsApp at{" "}
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="text-accent-strong underline underline-offset-2">{WHATSAPP_DISPLAY}</a>{" "}
          or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent-strong underline underline-offset-2">{CONTACT_EMAIL}</a>.
          Card checkout is coming later; until then nothing can charge you automatically.
        </p>
      </section>

      <section className="mt-20" aria-labelledby="included-h">
        <h2 id="included-h" className="text-3xl font-bold">Every plan includes</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {included.map((item) => (
            <li key={item} className="neo flex items-start gap-3 p-5 text-sm leading-relaxed">
              <Check size={17} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden /><span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20" aria-labelledby="price-faq-h">
        <h2 id="price-faq-h" className="text-3xl font-bold">Pricing questions</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {questions.map((item) => (
            <article key={item.q} className="neo p-6">
              <h3 className="text-lg font-semibold">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="glass mt-20 rounded-3xl p-8 text-center sm:p-12">
        <h2 className="text-3xl font-bold">Try it before you pay anything</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">Open the demo workspace, issue a permission and send a test request. It takes about two minutes.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link to="/app" className="btn-primary">Launch app</Link>
          <Link to="/docs" className="btn-quiet">Read the API docs</Link>
          <Link to="/contact" className="btn-quiet">Ask a question</Link>
        </div>
      </section>
    </>
  );
}
