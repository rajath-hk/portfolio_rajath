import { useLayoutEffect, useRef } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { PortraitStage } from "./PortraitStage";
import { gsap, useReducedMotion, useReveal } from "@/lib/motion";
import { profile } from "@/data/profile";

const STATEMENT =
  "I like software that holds up when real people use it: exams that save every answer, notes that never leave your laptop, and a lab that runs code in eight languages.";

/** Words of the statement set in the editorial serif. */
const ACCENT_WORDS = new Set(["real", "people", "offline,"]);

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
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="container grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Sticky portrait column */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="kicker" data-reveal>
              01 / About
            </p>
            <h2 id="about-title" className="text-display-md font-medium" data-reveal>
              A developer with <span className="serif-accent">an editor's eye</span>
              <SignalTrace />
            </h2>
            <div className="mt-10">
              <PortraitStage />
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 lg:pl-8">
          <p ref={statement} className="text-[clamp(1.7rem,3.3vw,2.75rem)] font-normal leading-[1.16] tracking-[-0.035em]">
            {STATEMENT.split(" ").map((w, i) => (
              <span key={i} data-word className={ACCENT_WORDS.has(w) ? "serif-accent text-[1.08em]" : "inline"}>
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
            <h3 className="mb-10 text-2xl font-medium tracking-[-0.02em]" data-reveal>
              How I got here
            </h3>
            <div className="relative">
              <div aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-paper/10">
                <div ref={line} className="h-full w-full origin-top bg-paper/60" />
              </div>
              <ol className="space-y-12">
                {journey.map((step) => (
                  <li key={step.title} className="relative pl-12" data-reveal>
                    <span aria-hidden className="absolute left-[3px] top-2 h-[9px] w-[9px] rotate-45 border border-paper/60 bg-night" />
                    <p className="font-mono text-[0.75rem] uppercase tracking-[0.12em] text-haze">{step.when}</p>
                    <h4 className="mt-2 text-xl font-medium tracking-[-0.02em]">{step.title}</h4>
                    <p className="mt-2 max-w-[36rem] text-paper/70">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Interests */}
          <div className="mt-20 grid gap-10 md:grid-cols-2" data-reveal>
            <div>
              <h3 className="text-lg font-medium tracking-[-0.02em]">Technical interests</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {interests.technical.map((i) => (
                  <li key={i} className="chip">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium tracking-[-0.02em]">Away from the editor</h3>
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
