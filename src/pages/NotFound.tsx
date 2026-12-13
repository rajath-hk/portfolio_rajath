import { Link, useLocation } from "react-router-dom";
import { StaticSculpture } from "@/components/three/HeroVisual";
import { usePageMeta } from "@/lib/meta";

export default function NotFound() {
  const { pathname } = useLocation();
  usePageMeta({ title: "Page not found | Rajath Hegde" });

  return (
    <section className="flex min-h-[100svh] items-center pb-20 pt-28">
      <div className="container grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="text-sm text-cyan">Error 404</p>
          <h1 className="mt-3 font-display text-display-lg font-bold">This page isn't connected to anything</h1>
          <p className="mt-6 max-w-[30rem] text-lg text-paper/70">
            There's no page at <span className="break-all text-paper">{pathname}</span>. It may have moved when the site
            was rebuilt. Head back to the start or go straight to the projects.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link to="/#projects" className="btn btn-ghost">
              See projects
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[420px] opacity-60" aria-hidden>
          <StaticSculpture />
        </div>
      </div>
    </section>
  );
}
