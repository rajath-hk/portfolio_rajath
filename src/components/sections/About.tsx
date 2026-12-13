import { useLayoutEffect, useRef } from "react";
import profileImage from "@/assets/profile.webp";
import { gsap, useReducedMotion, useReveal } from "@/lib/motion";
import { profile } from "@/data/profile";

const STATEMENT =
  "I like software that holds up when real people use it: exams that save every answer, notes that never leave your laptop, and a lab that runs code in eight languages.";

/** Verified milestones, in order. */
const journey = [
  {
    when: "2021 to 2024",
    title: "Learning the fundamentals",
    text: "BCA at MGM Evening College, Udupi: data structures, databases, object-oriented programming and software engineering.",
  },
  {
    when: "2023 onward",
    title: "Editing and motion",
    text: "Video editing and animation for MOV Agency's courses. It taught me pacing, clarity and how to explain one idea at a time.",
  },
  {
    when: "Side projects",
    title: "Building for the browser",
    text: "An online classroom with real-time messaging, a desktop-style portfolio called HegdeOS, and an AR experiment in Unity.",
  },
  {
    when: "2026, MCA",
    title: "Software that runs for real",
    text: "CampusQuiz and the Virtual Programming Lab for my department, and MemoGraph, a private AI memory app that runs fully offline.",
  },
];

const interests = {
  technical: ["Local-first and offline AI", "Developer tools", "Testing and reliability", "3D on the web"],
  creative: profile.interests,
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  const statement = useRef<HTMLParagraphElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useReveal(root);

  useLayoutEffect(() => {
    if (reduced || !root.current) return;
    const ctx = gsap.context(() => {
      // Words brighten in reading order as the statement scrolls through the viewport.
      gsap.fromTo(
        statement.current!.querySelectorAll("[data-word]"),
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: statement.current, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: line.current?.parentElement, start: "top 70%", end: "bottom 60%", scrub: true },
        },
      );
      gsap.fromTo(
        "[data-portrait]",
        { clipPath: "inset(18% 12% 18% 12%)", scale: 1.15 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-portrait]", start: "top 90%", end: "top 35%", scrub: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="container grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Sticky portrait column */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="about-title" className="font-display text-display-md font-semibold" data-reveal>
              About
            </h2>
            <figure className="mt-8 max-w-[320px] overflow-hidden rounded-2xl border border-white/[0.06] bg-panel">
              <div data-portrait className="relative aspect-[4/5] overflow-hidden">
                <img
                  src={profileImage}
                  alt="Portrait of Rajath Hegde"
                  width={640}
                  height={1032}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top grayscale contrast-[1.05]"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/80 via-volt/10 to-violet/20 mix-blend-color" />
              </div>
              <figcaption className="flex items-center justify-between px-4 py-3 text-sm text-haze">
                <span>{profile.location}</span>
                <span className="flex items-center gap-2 text-paper/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan" aria-hidden /> Open to roles
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="lg:col-span-8 lg:pl-8">
          <p ref={statement} className="font-display text-[clamp(1.7rem,3.3vw,2.75rem)] font-medium leading-[1.18] tracking-[-0.015em]">
            {STATEMENT.split(" ").map((w, i) => (
              <span key={i} data-word className="inline">
                {w}{" "}
              </span>
            ))}
          </p>

          <div className="mt-14 grid gap-8 text-paper/75 md:grid-cols-2 md:gap-10">
            <p data-reveal>
              I'm an MCA student at AMC Engineering College in Bengaluru. Most of what I build starts with a problem I can see
              around me: a department that needs to run exams online, a lab that needs one place to write and review code,
              and my own need for a private place to keep notes and recordings.
            </p>
            <p data-reveal>
              Before code took over, I spent a few years editing video and designing for small brands. That work still shapes
              how I build software. I care about pacing, clear language and how a screen feels to the person using it, as
              much as I care about tests and data that never gets lost.
            </p>
          </div>

          {/* Journey timeline */}
          <div className="relative mt-20">
            <h3 className="mb-10 font-display text-2xl font-semibold" data-reveal>
              How I got here
            </h3>
            <div className="relative">
              <div aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-white/10">
                <div ref={line} className="h-full w-full origin-top bg-gradient-to-b from-cyan via-volt to-violet" />
              </div>
              <ol className="space-y-12">
                {journey.map((step) => (
                  <li key={step.title} className="relative pl-12" data-reveal>
                    <span aria-hidden className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-cyan bg-night" />
                    <p className="text-sm text-cyan">{step.when}</p>
                    <h4 className="mt-1 font-display text-xl font-semibold">{step.title}</h4>
                    <p className="mt-2 max-w-[36rem] text-paper/70">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Interests */}
          <div className="mt-20 grid gap-10 md:grid-cols-2" data-reveal>
            <div>
              <h3 className="font-display text-lg font-semibold">Technical interests</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {interests.technical.map((i) => (
                  <li key={i} className="chip">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Away from the editor</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {interests.creative.map((i) => (
                  <li key={i} className="chip">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
