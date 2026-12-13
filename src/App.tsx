import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import SiteNav from "@/components/layout/SiteNav";
import SiteFooter from "@/components/layout/SiteFooter";
import Loader from "@/components/layout/Loader";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import { IntroContext } from "@/lib/intro";
import { ScrollTrigger, SmoothScrollProvider, useSmoothScroll } from "@/lib/motion";

const ProjectDetail = lazy(() => import("@/pages/ProjectDetail"));

/** Old multi-page URLs now point at sections of the single story page. */
const LEGACY_ROUTES: Record<string, string> = {
  "/about": "about",
  "/skills": "skills",
  "/experience": "education",
  "/projects": "projects",
  "/contact": "contact",
};

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const scroller = useSmoothScroll();

  useLayoutEffect(() => {
    if (!hash) {
      scroller.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, scroller]);

  useEffect(() => {
    const id = hash.replace("#", "");
    // Let the new page lay out and measure its pinned sections before jumping.
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (id) scroller.scrollTo(decodeURIComponent(id), { immediate: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname, hash, scroller]);

  return null;
}

function PageFrame() {
  const { pathname } = useLocation();
  return (
    <main id="main" key={pathname} className="animate-in fade-in duration-500">
      <Suspense fallback={<div className="min-h-[100svh]" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          {Object.entries(LEGACY_ROUTES).map(([path, id]) => (
            <Route key={path} path={path} element={<Navigate to={`/#${id}`} replace />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
  );
}

export default function App() {
  const [introReady, setIntroReady] = useState(false);
  const onIntroDone = useCallback(() => setIntroReady(true), []);
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

  return (
    <BrowserRouter basename={basename}>
      <SmoothScrollProvider>
        <IntroContext.Provider value={introReady}>
          <div className="grain relative min-h-screen">
            <Loader onDone={onIntroDone} />
            <ScrollManager />
            <SiteNav />
            <PageFrame />
            <SiteFooter />
            <Toaster theme="dark" position="bottom-right" />
          </div>
        </IntroContext.Provider>
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}
