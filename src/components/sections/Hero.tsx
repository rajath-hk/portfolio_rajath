import { useLayoutEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { heroState } from "@/components/three/heroState";
import { SplitText } from "@/components/ui-kit/SplitText";
import { profile } from "@/data/profile";
import { useIntroReady } from "@/lib/intro";
import { gsap, useReducedMotion, useSmoothScroll } from "@/lib/motion";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIntroReady();
  const reduced = useReducedMotion();
  const scroller = useSmoothScroll();

  // Leaving the hero: the name drifts up and loosens, the rest fades a little faster.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-name]", { yPercent: -30, scale: 0.94, opacity: 0.1, transformOrigin: "0% 100%", ease: "none", scrollTrigger: st });
      gsap.to("[data-hero-rest]", { yPercent: -40, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "60% top" } });
      gsap.to("[data-hero-bar]", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "25% top" } });
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  // Tell the 3D scene how much room there is above the text on narrow screens.
  useLayoutEffect(() => {
    const el = root.current;
    const copy = el?.querySelector<HTMLElement>("[data-hero-copy]");
    if (!el || !copy) return;
    const measure = () => {
      const h = window.innerHeight;
      heroState.bandTop = 72 / h;
      heroState.bandBottom = (copy.offsetTop - 12) / h;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Entrance: one orchestrated sequence once the intro lifts.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.set(".split-char", { yPercent: 118 });
      gsap.set("[data-hero-fade]", { opacity: 0, y: 16 });
      gsap.set("[data-hero-rule]", { scaleX: 0 });
    }, el);
    const scene = document.querySelector("[data-scene-inner]");
    if (scene) ctx.add(() => gsap.set(scene, { opacity: 0, scale: 0.94 }));
    if (!ready) return () => ctx.revert();
    ctx.add(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(".split-char", { yPercent: 0, duration: 1.4, stagger: 0.03 })
        .to(scene ?? [], { opacity: 1, scale: 1, duration: 2.2 }, 0.15)
        .to("[data-hero-rule]", { scaleX: 1, duration: 1.6, ease: "expo.inOut" }, 0.3)
        .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55);
    });
    return () => ctx.revert();
  }, [ready, reduced]);

  const toSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scroller.scrollTo(id);
  };

  return (
    <section
      ref={root}
      id="top"
      aria-label="Introduction"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pb-8 pt-28 md:pb-10"
    >
      <div className="container">
        <div data-hero-copy className="max-w-[60rem]">
          <p data-hero-fade className="kicker [@media(max-height:720px)]:mb-3">
            {profile.role}
          </p>
          <h1 data-hero-name className="text-display-xl font-medium will-change-transform">
            <SplitText text="Rajath" className="block" />
            <SplitText text="Hegde" className="block" charClassName="split-char text-metal" />
          </h1>
          <div data-hero-rest>
            <p
              data-hero-fade
              className="mt-8 max-w-[31rem] text-lg leading-relaxed text-paper/65 md:mt-10 md:text-xl md:leading-relaxed [@media(max-height:720px)]:mt-5 [@media(max-height:720px)]:text-base"
            >
              {profile.intro}
            </p>
            <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3 [@media(max-height:720px)]:mt-6">
              <a href="#projects" className="btn btn-primary" onClick={toSection("projects")}>
                View selected work <ArrowRight className="arrow h-4 w-4" aria-hidden />
              </a>
              <a href="#contact" className="btn btn-ghost" onClick={toSection("contact")}>
                Get in touch
              </a>
            </div>
          </div>
        </div>

        {/* Footer bar of the opening scene: location, scroll cue, availability. */}
        <div data-hero-bar className="mt-12 md:mt-16 [@media(max-height:720px)]:mt-8">
          <div data-hero-rule className="h-px origin-left bg-paper/15" />
          <div className="mt-4 grid grid-cols-2 items-center font-mono text-[0.72rem] uppercase tracking-[0.14em] text-haze md:grid-cols-3">
            <span data-hero-fade>{profile.location}</span>
            <a
              href="#about"
              data-hero-fade
              onClick={toSection("about")}
              className="group hidden items-center justify-center gap-3 transition-colors hover:text-paper md:flex"
            >
              <span className="relative block h-8 w-px overflow-hidden bg-paper/15" aria-hidden>
                <span className="absolute inset-x-0 top-0 h-1/3 bg-paper motion-safe:animate-[cue-travel_2.2s_var(--ease-in-out)_infinite]" />
              </span>
              Scroll
            </a>
            <span data-hero-fade className="flex items-center justify-end gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-steel" aria-hidden />
              Open to roles
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
