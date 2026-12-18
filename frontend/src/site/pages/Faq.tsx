import { Link } from "react-router-dom";
import Accordion from "../../components/Accordion";
import { FAQS } from "../faq";
import { useSeo } from "../../hooks/useSeo";
import { metaForPath } from "../../seo/site";

export default function Faq() {
  useSeo(metaForPath("/faq"));
  return (
    <>
      <header className="max-w-3xl">
        <h1 className="text-4xl font-bold sm:text-5xl">Frequently asked questions</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">Short answers about sign-in, which products can use it, and safety. Cannot find yours? <Link className="text-accent-strong underline underline-offset-2" to="/contact">Contact us</Link>.</p>
      </header>
      <div className="mt-10 max-w-3xl"><Accordion items={FAQS} /></div>
    </>
  );
}
