import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Github, Linkedin, Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { useSmoothScroll } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const NAV_SECTIONS = [
  { id: "about", label: "About", color: "#35c48f" },
  { id: "skills", label: "Skills", color: "#ff9650" },
  { id: "projects", label: "Projects", color: "#cbb8f5" },
  { id: "creative", label: "Creative", color: "#f2559b" },
  { id: "education", label: "Education", color: "#ffc93c" },
  { id: "contact", label: "Contact", color: "#ff6b57" },
] as const;

/** The last section whose top has passed the middle of the screen. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      let now: string | null = null;
      for (const s of NAV_SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) now = s.id;
      }
      setActive(now);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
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
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // On small screens the bar steps aside while the visitor reads down the page.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 240 || y < lastY - 6) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      document.body.style.overflow = "";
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
      <a href="#main" className="btn btn-sun fixed left-4 top-3 z-[80] -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>

      <header
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 transition-transform duration-500 [transition-timing-function:var(--ease-out)]",
          hidden && !open && "max-lg:-translate-y-full",
        )}
      >
        <div className="gutter flex items-center justify-between gap-2 py-3 md:py-4 [&>*]:pointer-events-auto">
          <Link
            to="/"
            onClick={goHome}
            aria-label="Rajath Hegde, back to top"
            className="flex h-11 items-center whitespace-nowrap rounded-full bg-ink px-4 font-display text-[1.12rem] uppercase tracking-[0.01em] text-cream transition-transform duration-500 [transition-timing-function:var(--spring)] hover:-rotate-2 hover:scale-105 max-[359px]:px-3 max-[359px]:text-base"
          >
            Rajath Hegde
          </Link>

          <nav aria-label="Sections" className="on-light hidden lg:block">
            <ul className="flex h-11 items-center gap-0.5 rounded-full bg-cream p-1 shadow-[0_10px_28px_-10px_rgba(21,15,38,0.55)]">
              {NAV_SECTIONS.map((s) => (
                <li key={s.id} className="h-full">
                  <a
                    href={`#${s.id}`}
                    onClick={go(s.id)}
                    aria-current={active === s.id ? "true" : undefined}
                    className="flex h-full items-center rounded-full px-4 text-[0.92rem] font-semibold text-ink transition-colors duration-300 hover:bg-ink/[0.07]"
                    style={active === s.id ? { background: s.color } : undefined}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a href="#contact" onClick={go("contact")} className="btn btn-sun min-h-[44px] px-5 shadow-[0_10px_28px_-10px_rgba(21,15,38,0.55)] text-[0.92rem] max-lg:px-4 max-[359px]:hidden">
              Say hello
            </a>
            <button
              ref={menuButton}
              type="button"
              className="btn btn-cream min-h-[44px] px-4 shadow-[0_10px_28px_-10px_rgba(21,15,38,0.55)] text-[0.92rem] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="h-[18px] w-[18px]" aria-hidden /> : <Menu className="h-[18px] w-[18px]" aria-hidden />}
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-between gap-6 overflow-y-auto bg-violet px-5 pb-8 pt-24 lg:hidden",
          "transition-[clip-path,visibility] duration-500 [transition-timing-function:var(--ease-out)]",
          // Visible at once on open so the first link can take focus; it hides only after the wipe on close.
          open
            ? "visible [clip-path:polygon(0_0,100%_0,100%_100%,75%_102%,50%_100%,25%_102%,0_100%)]"
            : "invisible [clip-path:polygon(0_0,100%_0,100%_0,75%_-6%,50%_0,25%_-6%,0_0)]",
        )}
      >
        <nav aria-label="Sections">
          <ul>
            {NAV_SECTIONS.map((s, i) => (
              <li
                key={s.id}
                className={cn("transition-[transform,opacity] duration-500 [transition-timing-function:var(--spring)]", open ? "opacity-100" : "translate-y-8 rotate-2 opacity-0")}
                style={{ transitionDelay: open ? `${100 + i * 45}ms` : "0ms" }}
              >
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={`#${s.id}`}
                  onClick={go(s.id)}
                  tabIndex={open ? 0 : -1}
                  className="shout block py-[0.09em] text-[clamp(2.6rem,min(15vw,9.4svh),4.6rem)] leading-[1.02]"
                  style={{ color: active === s.id ? "#ffc93c" : undefined }}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex gap-3">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="btn btn-cream flex-1">
            <Github className="h-4 w-4" aria-hidden /> GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="btn btn-cream flex-1">
            <Linkedin className="h-4 w-4" aria-hidden /> LinkedIn
          </a>
        </div>
      </div>
    </>
  );
}
