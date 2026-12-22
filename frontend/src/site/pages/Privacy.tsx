import { Link } from "react-router-dom";
import { LegalPage, Section } from "../Legal";
import { openCookieSettings } from "../../lib/consent";
import { useSeo } from "../../hooks/useSeo";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK, metaForPath } from "../../seo/site";

// NOTE FOR THE OPERATOR: this text describes what the software actually does. Have a qualified lawyer
// review it, and add your legal entity name and registered address, before a public launch.
export default function Privacy() {
  useSeo(metaForPath("/privacy"));
  return (
    <LegalPage title="Privacy Policy">
      <Section id="who" title="Who we are">
        <p>AGENTKEY is a web service that lets people sign in, register AI agents, grant them limited permissions and verify those permissions. "We" means the AGENTKEY operators. Contact us at <a className="text-accent-strong underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or on WhatsApp at <a className="text-accent-strong underline" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a>.</p>
      </Section>
      <Section id="collect" title="What we collect">
        <ul>
          <li><strong>Account.</strong> Firebase Authentication processes your email address and sign-in credentials. AGENTKEY receives a Firebase account identifier, email address and display name, then stores the account profile, owner key and verification key. AGENTKEY does not receive or store your raw password.</li>
          <li><strong>Agent and permission records.</strong> Agent names and descriptions, the permissions you issue, and the proofs that let a product check them.</li>
          <li><strong>Verification logs.</strong> When a service checks one of your agents: time, agent ID, requested action and resource, result, reason, and a request ID. Logs contain no signatures or policy contents.</li>
          <li><strong>Messages you send us.</strong> Your name, email and message if you use the contact form.</li>
        </ul>
        <p>You may sign in using email and password, Google or GitHub. If you choose a social provider, that provider shares the account information permitted by your provider settings and Firebase. Do not put personal information or secrets in agent names or descriptions.</p>
      </Section>
      <Section id="storage" title="Where records are stored">
        <p>Accounts, agents, permissions, logs and contact messages are stored in a managed Redis database (Upstash) used by the AGENTKEY API, which runs as a serverless function on Vercel. They are not written to a public blockchain. A product that you give a verification key can ask whether a permission is valid. It does not receive your password.</p>
        <p>Demo workspaces created from the sign-in page are temporary. The 25 most recent demo workspaces are kept and older ones are deleted automatically.</p>
      </Section>
      <Section id="use" title="How we use information">
        <ul>
          <li>To provide the service: show your agents, check permissions and answer verification requests.</li>
          <li>To keep the service secure and prevent abuse and replay attacks.</li>
          <li>To reply to your messages and to activate paid plans you request.</li>
        </ul>
        <p>We do not sell personal information and we do not use it for advertising or profiling.</p>
      </Section>
      <Section id="basis" title="Legal bases">
        <p>Where data protection law such as the GDPR applies: we process account and agent data to perform the service you request (contract); security logs for our legitimate interest in protecting the service; and contact messages with your consent, which you may withdraw at any time.</p>
      </Section>
      <Section id="processors" title="Who processes your data">
        <ul>
          <li><strong>Vercel Inc.</strong> hosts the website and runs the AGENTKEY API, and may process technical request data such as IP address to deliver them.</li>
          <li><strong>Upstash Inc.</strong> provides the managed Redis database that stores AGENTKEY account profiles, agent records, permissions and logs.</li>\n          <li><strong>Google and GitHub.</strong> If you choose either sign-in option, the relevant provider authenticates you and shares the account information needed to sign you in.</li>\n          <li><strong>Google Firebase.</strong> Firebase Authentication manages sign-in credentials and verifies identity tokens for AGENTKEY.</li>
          <li><strong>WhatsApp (Meta)</strong> processes messages only if you choose to contact us on WhatsApp, under its own terms.</li>
        </ul>
        <p>These providers may process data outside your country. We rely on their published safeguards.</p>
      </Section>
      <Section id="cookies" title="Cookies and browser storage">
        <p>We use browser storage to keep you signed in. This is strictly necessary and does not need consent. We also store your cookie choice. We do not load analytics or advertising today. If we add analytics, it will only run if you have allowed it.</p>
        <p><button className="text-accent-strong underline underline-offset-2" onClick={openCookieSettings}>Change cookie settings</button></p>
      </Section>
      <Section id="retention" title="How long we keep data">
        <p>Account, agent and permission records are kept while your account is active. Verification logs and contact messages are kept for up to 12 months after they were created or last answered.</p>
      </Section>
      <Section id="security" title="Security">
        <p>Each account can only read its own agents, permissions and logs. Authentication passwords are handled by Firebase and are not stored by AGENTKEY. The signing secret used for proofs is never sent to the browser. Verification keys and session tokens are stored as hashes or kept server-side. No system is perfectly secure, and AGENTKEY has not been professionally audited.</p>
      </Section>
      <Section id="rights" title="Your rights">
        <p>Depending on where you live, you may have the right to access, correct, delete, restrict or object to our use of your data, and to receive a copy of it. To use these rights, <Link className="text-accent-strong underline" to="/contact">contact us</Link> or email <a className="text-accent-strong underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You may also complain to your local data protection authority.</p>
      </Section>
      <Section id="children" title="Children">
        <p>AGENTKEY is not intended for anyone under 18 and we do not knowingly collect their data.</p>
      </Section>
      <Section id="changes" title="Changes to this policy">
        <p>We will update this page when our practices change and show the date at the top.</p>
      </Section>
    </LegalPage>
  );
}
