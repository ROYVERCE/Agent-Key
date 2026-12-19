import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PublicLayout from "./site/PublicLayout";
import Landing from "./site/pages/Landing";
import HowItWorks from "./site/pages/HowItWorks";
import Pricing from "./site/pages/Pricing";
import Roadmap from "./site/pages/Roadmap";
import Docs from "./site/pages/Docs";
import Faq from "./site/pages/Faq";
import Contact from "./site/pages/Contact";
import Privacy from "./site/pages/Privacy";
import Terms from "./site/pages/Terms";
import NotFound from "./site/pages/NotFound";
import CookieBanner from "./components/CookieBanner";
import { Spinner } from "./components/ui";

// The dashboard is loaded only when someone opens the app.
const AppRoutes = lazy(() => import("./AppRoutes"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Loading dashboard" /></div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="how-it-works" element={<HowItWorks />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="docs" element={<Docs />} />
            <Route path="faq" element={<Faq />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/app/*" element={<AppRoutes />} />
        </Routes>
      </Suspense>
      <CookieBanner />
    </BrowserRouter>
  );
}
