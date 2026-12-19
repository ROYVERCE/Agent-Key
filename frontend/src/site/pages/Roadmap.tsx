import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, CircleDashed, Clock3, Compass } from "lucide-react";
import { useSeo } from "../../hooks/useSeo";
import { metaForPath } from "../../seo/site";

const stages = [
  {
    label: "Available now",
    icon: CheckCircle2,
    tone: "text-ok",
    intro: "The core product is live: create an owner account, give agents scoped permissions and verify decisions from your own server.",
    items: [
      ["Owner accounts and agent registry", "One account owns the agents it registers and can pause or revoke them."],
      ["Expiring, scoped permissions", "Authorize one action on one resource, with an optional spending cap."],
      ["Verification API and audit trail", "Check each action server-side and inspect approved or rejected results."],
      ["Persistent production storage", "Vercel deployments require Upstash Redis; local development can use a JSON file."],
    ],
  },
  {
    label: "Next up",
    icon: Clock3,
    tone: "text-accent-strong",
    intro: "The next focus is making a first real integration easier to launch and operate.",
    items: [
      ["Copy-paste integration guides", "Step-by-step examples for common server frameworks and agent runtimes."],
      ["Usage visibility", "Make verification volume and operational health easier to understand."],
      ["Better first-run guidance", "Guide a new owner from account creation to a successful live check."],
    ],
  },
  {
    label: "Exploring",
    icon: CircleDashed,
    tone: "text-muted",
    intro: "These ideas depend on customer feedback and operational readiness; they are not delivery commitments.",
    items: [
      ["Team access and shared workspaces", "Let multiple trusted operators manage agents with clear roles."],
      ["Self-serve billing and plan limits", "Replace early-access manual upgrades with transparent account controls."],
      ["SDKs and more integrations", "Evaluate maintained client libraries after the API and onboarding stabilize."],
    ],
  },
];

export default function Roadmap() {
  useSeo(metaForPath("/roadmap"));
  return (
    <>
      <header className="mx-auto max-w-3xl text-center">
        <p className="neo-inset mx-auto inline-flex items-center gap-2 px-4 py-1.5 text-xs text-muted">
          <Compass size={14} className="text-accent-strong" aria-hidden /> Public product roadmap
        </p>
        <h1 className="mt-6 text-4xl font-bold sm:text-5xl">A clear path from first agent to production</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          AGENTKEY is focused on one job: help your product check what an AI agent may do, before it does it.
          Here is what works today, what we are improving next and what still needs customer feedback.
        </p>
      </header>

      <ol className="mx-auto mt-12 max-w-4xl space-y-6">
        {stages.map((stage, index) => (
          <li key={stage.label} className="neo p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="neo-inset grid h-12 w-12 shrink-0 place-items-center">
                <stage.icon size={22} className={stage.tone} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted">Stage {index + 1}</p>
                <h2 className="mt-1 text-2xl font-semibold">{stage.label}</h2>
                <p className="mt-2 leading-relaxed text-muted">{stage.intro}</p>
                <ul className="mt-5 space-y-3">
                  {stage.items.map(([title, detail]) => (
                    <li key={title} className="neo-inset px-4 py-3">
                      <h3 className="font-medium">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <section className="glass mx-auto mt-10 max-w-4xl rounded-3xl p-7 text-center sm:p-10">
        <h2 className="text-2xl font-bold">Help choose what comes next</h2>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-muted">
          The roadmap is directional, not a delivery promise. Tell us what framework you use and where your agent authorization flow gets stuck.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="btn-primary">Share feedback <ArrowRight size={16} aria-hidden /></Link>
          <Link to="/docs" className="btn-quiet">Read the API docs</Link>
        </div>
      </section>
    </>
  );
}
