import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PublicLayout from "./site/PublicLayout";
import Landing from "./site/pages/Landing";
import CookieBanner from "./components/CookieBanner";
import { Spinner } from "./components/ui";

// Keep the landing page in the first bundle; load secondary pages only when visited.
const HowItWorks = lazy(() => import("./site/pages/HowItWorks"));
const Pricing = lazy(() => import("./site/pages/Pricing"));
const Roadmap = lazy(() => import("./site/pages/Roadmap"));
const Docs = lazy(() => import("./site/pages/Docs"));
const Faq = lazy(() => import("./site/pages/Faq"));
const Contact = lazy(() => import("./site/pages/Contact"));
const Privacy = lazy(() => import("./site/pages/Privacy"));
const Terms = lazy(() => import("./site/pages/Terms"));
const NotFound = lazy(() => import("./site/pages/NotFound"));

// The dashboard is loaded only when someone opens the app.
const AppRoutes = lazy(() => import("./AppRoutes"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Loading page" /></div>}>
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
