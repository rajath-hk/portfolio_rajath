import { Link, useLocation } from "react-router-dom";
import Sky from "@/components/layout/Sky";
import { Burst, Shout } from "@/components/ui-kit/Comic";
import { usePageMeta } from "@/lib/meta";
import { useWorldInput } from "@/lib/worldInput";

export default function NotFound() {
  const { pathname } = useLocation();
  usePageMeta({ title: "Page not found | Rajath Hegde" });
  useWorldInput();

  return (
    <section>
      <Sky />
      <div className="gutter relative z-[2] grid min-h-[100svh] items-center gap-6 pb-20 pt-28 md:grid-cols-2">
        <div className="max-md:order-2">
          <Shout as="h1" text="This page isn't connected to" accent="anything" className="text-big" />
          <p className="mt-5 max-w-[30rem] text-lg">
            There's no page at <span className="break-all font-bold">{pathname}</span>. It may have moved when the site was
            rebuilt. Head back to the start or go straight to the projects.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-sun">
              Back to home
            </Link>
            <Link to="/#projects" className="btn btn-line">
              See projects
            </Link>
          </div>
        </div>
        <Burst className="mx-auto aspect-square w-[min(74vw,480px)] animate-[burst-in_0.8s_var(--ease-out)_both]">
          <span className="shout block -rotate-6 text-[clamp(5rem,20vw,9.5rem)] leading-none text-ink">404</span>
        </Burst>
      </div>
    </section>
  );
}
