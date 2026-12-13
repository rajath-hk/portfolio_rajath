import { useEffect, useLayoutEffect, useRef } from "react";
import { Github, Linkedin } from "lucide-react";
import HeroVisual from "@/components/three/HeroVisual";
import { heroState } from "@/components/three/heroState";
import { SplitText } from "@/components/ui-kit/SplitText";
import { profile } from "@/data/profile";
import { useIntroReady } from "@/lib/intro";
import { gsap, ScrollTrigger, useReducedMotion, useSmoothScroll } from "@/lib/motion";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIntroReady();
  const reduced = useReducedMotion();
  const scroller = useSmoothScroll();

  // Pointer input for the 3D scene (fine pointers only, no re-renders).
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Scroll progress drives the sculpture and a gentle parallax exit for the text.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          heroState.scroll = self.progress;
        },
      });
      if (!reduced) {
        gsap.to("[data-hero-copy]", {
          yPercent: -18,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-dots]", {
          yPercent: 25,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, el);
    return () => {
      ctx.revert();
      heroState.scroll = 0;
    };
  }, [reduced]);

  // Entrance: one orchestrated sequence once the intro lifts.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.set(".split-char", { yPercent: 115 });
      gsap.set("[data-hero-fade]", { opacity: 0, y: 18 });
      gsap.set("[data-hero-visual]", { opacity: 0, scale: 0.92 });
    }, el);
    if (!ready) return () => ctx.revert();
    ctx.add(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(".split-char", { yPercent: 0, duration: 1.3, stagger: 0.035 })
        .to("[data-hero-visual]", { opacity: 1, scale: 1, duration: 1.8 }, 0.1)
        .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.45);
    });
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <section ref={root} id="top" aria-label="Introduction" className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-14 pt-28 md:items-center md:pb-0">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute -right-[10%] top-[8%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(61,107,255,0.22),transparent)]" />
        <div className="absolute -bottom-[30%] left-[20%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.14),transparent)]" />
        <div
          data-hero-dots
          className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(231,235,243,0.16)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)]"
        />
      </div>

      {/* 3D centrepiece */}
      <div
        data-hero-visual
        className="absolute inset-x-0 top-[6%] -z-10 h-[62%] opacity-70 md:inset-y-0 md:left-auto md:right-0 md:top-0 md:h-full md:w-[60%] md:opacity-100"
      >
        <HeroVisual />
      </div>

      <div className="container">
        <div data-hero-copy className="max-w-[46rem]">
          <p data-hero-fade className="mb-6 text-[0.95rem] font-medium text-cyan md:text-base">
            {profile.role}
          </p>
          <h1 className="font-display text-display-xl font-bold [font-variation-settings:'wdth'_88]">
            <SplitText text="Rajath" className="block" />
            <SplitText text="Hegde" className="block" />
          </h1>
          <p data-hero-fade className="mt-8 max-w-[34rem] text-lg leading-relaxed text-paper/75 md:text-xl">
            {profile.intro}
          </p>
          <div data-hero-fade className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                scroller.scrollTo("projects");
              }}
            >
              View projects
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <Github className="h-4 w-4" aria-hidden /> GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <Linkedin className="h-4 w-4" aria-hidden /> LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        data-hero-fade
        onClick={(e) => {
          e.preventDefault();
          scroller.scrollTo("about");
        }}
        className="absolute bottom-8 right-6 hidden items-center gap-3 text-sm text-haze transition-colors hover:text-paper md:right-10 md:flex"
      >
        Scroll to explore
        <span aria-hidden className="relative h-12 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-cyan" />
        </span>
      </a>
    </section>
  );
}
