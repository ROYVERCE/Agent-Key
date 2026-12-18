import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { useSeo } from "../../hooks/useSeo";
import { NOT_FOUND_PAGE } from "../../seo/site";

export default function NotFound() {
  useSeo(NOT_FOUND_PAGE);
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center py-16 text-center" aria-labelledby="nf-h">
      <span className="neo-inset grid h-20 w-20 place-items-center"><Compass size={34} className="text-accent" aria-hidden /></span>
      <p className="mt-8 font-display text-7xl font-bold text-line" aria-hidden>404</p>
      <h1 id="nf-h" className="mt-2 text-3xl font-bold">Page not found</h1>
      <p className="mt-3 leading-relaxed text-muted">The page you are looking for does not exist or has moved. Check the address, or pick one of these.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Go to home</Link>
        <Link to="/app" className="btn-quiet">Launch app</Link>
        <Link to="/contact" className="btn-quiet">Report a broken link</Link>
      </div>
    </section>
  );
}
