import { useLayoutEffect, useRef } from "react";
import { Github, Linkedin } from "lucide-react";
import { heroState } from "@/components/three/heroState";
import { SplitText } from "@/components/ui-kit/SplitText";
import { HubLabels } from "./HubLabels";
import { profile } from "@/data/profile";
import { useIntroReady } from "@/lib/intro";
import { gsap, ScrollTrigger, useReducedMotion, useSmoothScroll } from "@/lib/motion";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIntroReady();
  const reduced = useReducedMotion();
  const scroller = useSmoothScroll();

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
      // The page-wide 3D scene dims once the hero has gone, so it sits behind the content.
      // With reduced motion it stays still, so it fades further instead.
      const scene = document.querySelector("[data-scene]");
      if (scene) {
        gsap.fromTo(
          scene,
          { opacity: 1 },
          { opacity: reduced ? 0.12 : 0.3, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } },
        );
      }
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
      gsap.set(".split-char", { yPercent: 115 });
      gsap.set("[data-hero-fade]", { opacity: 0, y: 18 });
    }, el);
    const scene = document.querySelector("[data-scene-inner]");
    if (scene) ctx.add(() => gsap.set(scene, { opacity: 0, scale: 0.92 }));
    if (!ready) return () => ctx.revert();
    ctx.add(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(".split-char", { yPercent: 0, duration: 1.3, stagger: 0.035 })
        .to(scene ?? [], { opacity: 1, scale: 1, duration: 1.8 }, 0.1)
        .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.45);
    });
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <section ref={root} id="top" aria-label="Introduction" className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-14 pt-28 md:items-center [@media(max-height:720px)]:pb-8 md:pb-0">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div
          data-hero-dots
          className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(238,242,250,0.16)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)]"
        />
      </div>

      {/* The 3D centrepiece is the page-wide scene mounted in Home; these are its clickable hubs. */}
      <HubLabels />

      <div className="container">
        <div data-hero-copy className="max-w-[46rem]">
          <p data-hero-fade className="mb-6 text-[0.95rem] font-medium text-cyan md:text-base [@media(max-height:720px)]:mb-3">
            {profile.role}
          </p>
          <h1 className="font-display text-display-xl font-bold [font-variation-settings:'wdth'_88]">
            <SplitText text="Rajath" className="block" />
            <SplitText text="Hegde" className="block" />
          </h1>
          <p data-hero-fade className="mt-8 max-w-[34rem] text-lg leading-relaxed text-paper/75 md:text-xl [@media(max-height:720px)]:mt-5 [@media(max-height:720px)]:text-base">
            {profile.intro}
          </p>
          <div data-hero-fade className="mt-10 grid grid-cols-2 gap-3 [@media(max-height:720px)]:mt-6 sm:flex sm:flex-wrap sm:items-center">
            <a
              href="#projects"
              className="btn btn-primary col-span-2 sm:col-span-1"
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
        <svg aria-hidden viewBox="0 0 24 38" className="h-10 w-6" fill="none">
          <rect x="1" y="1" width="22" height="36" rx="11" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="12" cy="10" r="2.5" fill="#3EE7F4" className="motion-safe:animate-[scroll-wheel_1.8s_var(--ease-out)_infinite]" />
        </svg>
      </a>
    </section>
  );
}
