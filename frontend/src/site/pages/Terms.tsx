import { Link } from "react-router-dom";
import { LegalPage, Section } from "../Legal";
import { useSeo } from "../../hooks/useSeo";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_LINK, metaForPath } from "../../seo/site";

// NOTE FOR THE OPERATOR: add your legal entity and governing-law venue, and have a lawyer review before launch.
export default function Terms() {
  useSeo(metaForPath("/terms"));
  return (
    <LegalPage title="Terms of Service">
      <Section id="accept" title="Accepting these terms">
        <p>By using AGENTKEY you agree to these terms. If you do not agree, do not use the service. You must be at least 18 and able to enter a binding agreement.</p>
      </Section>
      <Section id="service" title="The service">
        <p>AGENTKEY is an <strong>early-access web service</strong>. It has <strong>not been professionally security audited</strong>, and may change, break or be withdrawn at any time. Do not use it to protect real patient data, real money, or anything where failure could cause harm without doing your own review.</p>
      </Section>
      <Section id="account" title="Your account and your responsibility">
        <p>Your AGENTKEY account controls every agent registered to it. You may sign in using email and password, Google or GitHub. Authentication credentials are handled by Firebase Authentication and the selected identity provider; do not share your passwords or verification keys. You are responsible for the permissions you issue and for revoking the ones you no longer want. You must provide accurate account information and protect access to the email or social account used to sign in.</p>
      </Section>
      <Section id="providers" title="Third-party sign-in providers">\n        <p>Google and GitHub sign-in are optional. If you choose one, your use of that provider is also subject to its own terms and privacy policy. AGENTKEY does not control those third-party services or their availability. You can use email and password instead.</p>\n      </Section>\n      <Section id="plans" title="Plans and payment">
        <p>The Free plan can be used at no cost. Paid plans (Starter and Pro) are described on the <Link className="text-accent-strong underline" to="/pricing">Pricing page</Link>. During early access paid plans are activated manually after you contact us, and no automatic charges are made through the website. We will tell you the price before activating anything. Plan limits are applied by hand during early access and may be adjusted with notice.</p>
      </Section>
      <Section id="use" title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>break the law or infringe anyone's rights;</li>
          <li>attack, overload, probe or bypass the security of the service;</li>
          <li>submit personal data, secrets or unlawful content as agent names or descriptions;</li>
          <li>use the service to deceive others about what an agent is authorised to do.</li>
        </ul>
      </Section>
      <Section id="advice" title="No advice, no payments">
        <p>Nothing in AGENTKEY is financial, legal or security advice. Spending limits are rules a service may check. AGENTKEY does not hold, move or guarantee any funds.</p>
      </Section>
      <Section id="availability" title="Availability">
        <p>The service can be unavailable. Verification fails closed when a check cannot be completed, so a legitimate request may be rejected during an outage.</p>
      </Section>
      <Section id="warranty" title="No warranty">
        <p>The service is provided "as is" and "as available", without warranties of any kind, to the fullest extent permitted by law.</p>
      </Section>
      <Section id="liability" title="Limit of liability">
        <p>To the fullest extent permitted by law, AGENTKEY and its operators are not liable for indirect, incidental or consequential loss, or for loss of funds, data or profits arising from your use of the service. Nothing here limits liability that cannot be limited by law.</p>
      </Section>
      <Section id="ip" title="Intellectual property">
        <p>The AGENTKEY name, design and software belong to their owners. You keep ownership of the content you submit and give us permission to store and process it to run the service.</p>
      </Section>
      <Section id="end" title="Suspension and ending">
        <p>We may suspend or end access if you break these terms or to protect the service. You may stop using AGENTKEY at any time and revoke your agents from the dashboard.</p>
      </Section>
      <Section id="law" title="Changes and governing law">
        <p>We may update these terms and will show the date at the top. Continued use means you accept the update. These terms are governed by the laws of the jurisdiction in which the operator is established.</p>
      </Section>
      <Section id="contact" title="Contact">
        <p>Questions? Email <a className="text-accent-strong underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or message us on WhatsApp at <a className="text-accent-strong underline" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a>.</p>
      </Section>
    </LegalPage>
  );
}
