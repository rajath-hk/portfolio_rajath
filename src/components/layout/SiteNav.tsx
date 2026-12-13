import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Github, Linkedin } from "lucide-react";
import { profile } from "@/data/profile";
import { useSmoothScroll } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MotionToggle } from "./MotionToggle";

export const NAV_SECTIONS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "creative", label: "Creative" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    const els = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [enabled]);
  return active;
}

export default function SiteNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const scroller = useSmoothScroll();
  const isHome = pathname === "/";
  const active = useActiveSection(isHome);

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (goingDown && y > 240) setHidden(true);
      else if (goingUp || y < 240) setHidden(false);
      setScrolled(y > 24);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Let sticky bars elsewhere move up into the space the nav leaves when it hides.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("nav-hidden", hidden && !open);
    return () => root.classList.remove("nav-hidden");
  }, [hidden, open]);

  // Mobile menu: lock scroll, focus the first link, close on Escape.
  useEffect(() => {
    if (!open) return;
    scroller.stop();
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      scroller.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      menuButton.current?.focus();
    };
  }, [open, scroller]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    if (isHome) {
      // The open menu pauses smooth scrolling; resume it before scrolling to the section.
      scroller.start();
      scroller.scrollTo(id);
      window.history.replaceState(null, "", `#${id}`);
    } else {
      navigate(`/#${id}`);
    }
  };

  const goHome = (e: React.MouseEvent) => {
    setOpen(false);
    if (isHome) {
      e.preventDefault();
      scroller.scrollTo(0);
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[80] -translate-y-24 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-night focus:translate-y-0"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 [transition-timing-function:var(--ease-out)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          scrolled || open ? "border-b border-white/[0.06] bg-night/75 backdrop-blur-md" : "border-b border-transparent",
        )}
      >
        <div className="container flex h-16 items-center justify-between md:h-[72px]">
          <Link to="/" onClick={goHome} className="group flex items-center" aria-label="Rajath Hegde, back to top">
            <span className="font-display text-[1.1rem] font-semibold tracking-tight transition-colors group-hover:text-cyan">Rajath Hegde</span>
          </Link>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={go(s.id)}
                    aria-current={active === s.id ? "true" : undefined}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-[0.92rem] transition-colors duration-300",
                      active === s.id ? "text-paper" : "text-haze hover:text-paper",
                    )}
                  >
                    {s.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-4 -bottom-0.5 h-px origin-left bg-cyan transition-transform duration-500 [transition-timing-function:var(--ease-out)]",
                        active === s.id ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <MotionToggle />
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="grid h-10 w-10 place-items-center rounded-full text-haze transition-colors hover:bg-white/5 hover:text-paper">
              <Github className="h-[18px] w-[18px]" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="grid h-10 w-10 place-items-center rounded-full text-haze transition-colors hover:bg-white/5 hover:text-paper">
              <Linkedin className="h-[18px] w-[18px]" />
            </a>
          </div>

          <button
            ref={menuButton}
            type="button"
            className="relative grid h-11 w-11 place-items-center rounded-full border border-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden className={cn("absolute h-px w-5 bg-paper transition-transform duration-300", open ? "rotate-45" : "-translate-y-[4px]")} />
            <span aria-hidden className={cn("absolute h-px w-5 bg-paper transition-transform duration-300", open ? "-rotate-45" : "translate-y-[4px]")} />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-px">
          <div ref={progress} className="h-full origin-left bg-gradient-to-r from-cyan via-volt to-violet" style={{ transform: "scaleX(0)" }} />
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-night px-6 pb-10 pt-28 duration-500 lg:hidden",
          // Visible at once on open so the first link can take focus; fade visibility only on close.
          open ? "visible opacity-100 transition-opacity" : "invisible opacity-0 transition-[opacity,visibility]",
        )}
      >
        <nav aria-label="Sections" className="flex-1">
          <ul className="space-y-1">
            {NAV_SECTIONS.map((s, i) => (
              <li
                key={s.id}
                className={cn("transition-[transform,opacity] duration-700 [transition-timing-function:var(--ease-out)]", open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}
                style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
              >
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={`#${s.id}`}
                  onClick={go(s.id)}
                  tabIndex={open ? 0 : -1}
                  className={cn("block py-2 font-display text-[2.6rem] font-semibold leading-tight tracking-tight", active === s.id ? "text-cyan" : "text-paper")}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <MotionToggle variant="full" tabIndex={open ? 0 : -1} className="mb-3" />
        <div className="flex gap-3">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="btn btn-ghost flex-1">
            <Github className="h-4 w-4" /> GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="btn btn-ghost flex-1">
            <Linkedin className="h-4 w-4" /> LinkedIn
          </a>
        </div>
      </div>
    </>
  );
}
