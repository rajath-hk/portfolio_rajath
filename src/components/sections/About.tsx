import { useEffect, useRef, useState } from "react";
import portrait from "@/assets/portrait.webp";
import { onChapter } from "@/components/world/state";
import { Burst, Shout, Tear } from "@/components/ui-kit/Comic";
import { profile } from "@/data/profile";
import { useReveal, useSmoothScroll } from "@/lib/motion";

const STATEMENT =
  "I like software that holds up when real people use it: exams that save every answer, notes that never leave your laptop, and a lab that runs code in eight languages.";

/** Verified milestones, in order. `title` ends with `accent`. */
const journey = [
  {
    when: "2021 to 2024",
    title: "Learning the",
    accent: "fundamentals",
    text: "BCA at MGM Evening College, Udupi: data structures, databases, object-oriented programming and software engineering.",
  },
  {
    when: "2023 onward",
    title: "Editing and",
    accent: "motion",
    text: "Video editing and animation. It taught me pacing, clarity and how to explain one idea at a time.",
  },
  {
    when: "Side projects",
    title: "Building for the",
    accent: "browser",
    text: "An online classroom with real-time messaging, a desktop-style portfolio called HegdeOS, and an AR experiment in Unity.",
  },
  {
    when: "2026, MCA",
    title: "Software that runs",
    accent: "for real",
    text: "CampusQuiz and the Virtual Programming Lab for my department, and MemoGraph, a private AI memory app that runs fully offline.",
  },
];

const interests = {
  technical: ["Local-first and offline AI", "Developer tools", "Testing and reliability", "3D on the web"],
  creative: profile.interests,
};

/** The pinned story on the floating island. */
function Story() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const scroller = useSmoothScroll();

  useEffect(
    () =>
      onChapter("about", (c) => {
        // The world moves between two moments around the middle of each step (BEATS in scene.ts).
        setBeat(Math.round(c.p * (journey.length - 1)));
        bar.current?.style.setProperty("transform", `scaleX(${c.p})`);
      }),
    [],
  );

  const show = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scroller.scrollTo(top + (i / (journey.length - 1)) * (el.offsetHeight - window.innerHeight));
  };

  return (
    <section ref={root} id="about" data-chapter="about" aria-label="How I got here" className="relative h-[460svh]">
      <div data-pin className="gutter sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-6 pt-20 short:pb-2 short:pt-14 wide:grid wide:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] wide:grid-rows-[1fr_auto] wide:gap-x-6 wide:pb-9">
        <div className="relative grid wide:content-center">
          {journey.map((j, i) => (
            <div key={j.title} className="beat col-start-1 row-start-1" data-state={i === beat ? "on" : i < beat ? "past" : "next"}>
              <Shout still as="h2" text={j.title} accent={j.accent} className="max-w-[11ch] text-title short:text-[2.3rem] narrow:mx-auto narrow:max-w-[14ch] narrow:text-center" />
              <p className="caption mt-4 max-w-[27rem] text-[1.02rem] leading-snug narrow:mx-auto wide:mt-6 wide:text-lg wide:leading-snug short:mt-3 short:text-[0.95rem]">{j.text}</p>
            </div>
          ))}
        </div>
        <div data-stage className="min-h-0 flex-1">
          <div className="only-flat h-full" aria-hidden>
            <div className="grid h-full place-items-center">
              <Burst key={beat} className="aspect-square h-[min(92%,30rem)] max-w-full animate-[toast-in_0.6s_var(--spring)_both]">
                <span className="shout block max-w-[6ch] text-center text-[clamp(1.6rem,3.4vw,3rem)] leading-[0.95] text-ink">{journey[beat].when}</span>
              </Burst>
            </div>
          </div>
        </div>
        <ol className="relative grid grid-cols-4 gap-1 rounded-[22px] bg-ink/85 p-2 pt-4 wide:col-span-2 wide:mx-auto wide:w-full wide:max-w-[820px]">
          <li aria-hidden className="absolute inset-x-5 top-2.5 h-1.5 overflow-hidden rounded-full bg-cream/20">
            <div ref={bar} className="h-full origin-left rounded-full bg-sun" style={{ transform: "scaleX(0)" }} />
          </li>
          {journey.map((j, i) => (
            <li key={j.when}>
              <button
                type="button"
                onClick={() => show(i)}
                aria-current={i === beat ? "step" : undefined}
                className={`min-h-[44px] w-full rounded-2xl px-1 text-[0.8rem] font-bold leading-tight transition-colors duration-300 wide:text-[0.98rem] ${i === beat ? "text-sun" : "hover:text-sun"}`}
              >
                {j.when}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Questions a recruiter asks first, answered beside the portrait. */
const answers: { q: string; a: React.ReactNode; cls: string; tail: string }[] = [
  { q: "What are you looking for?", a: "Software development and cloud engineering roles.", cls: "bg-sun", tail: "text-sun" },
  { q: "Where are you?", a: `${profile.location}, studying for my MCA at AMC Engineering College.`, cls: "bg-mint", tail: "text-mint" },
  { q: "Can I read your code?", a: "Yes. MemoGraph and the Virtual Programming Lab are public on GitHub.", cls: "bg-lilac", tail: "text-lilac" },
  { q: "And your resume?", a: "Ask in the contact form and I'll send the latest version.", cls: "bg-pink", tail: "text-pink" },
];

function Meet() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} data-solid aria-labelledby="meet-title" className="on-light tear-y relative z-[3] bg-cream py-20 text-ink md:py-28">
      <Tear side="top" seed={3} className="text-cream" />
      <div className="gutter">
        <Shout id="meet-title" text="A developer with" accent="an editor's eye" accentClass="text-violet" className="max-w-[15ch] text-huge" />

        <div className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          <div className="relative mx-auto w-full max-w-[400px] lg:sticky lg:top-24" data-reveal>
            <Burst className="absolute -inset-x-[22%] top-[-14%] aspect-square" spikes={17} />
            {/* A comic panel: the head breaks out over the top edge, the sides and bottom are cropped by the frame. */}
            <div className="relative mx-auto w-[84%] -rotate-2">
              <div className="absolute inset-x-0 bottom-0 top-[19%] border-[6px] border-ink bg-violet">
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[radial-gradient(circle,#a88bff_30%,transparent_33%)] bg-[length:14px_14px] [mask-image:linear-gradient(200deg,#000,transparent_62%)]"
                />
              </div>
              <div className="relative mx-[5px] overflow-hidden pb-[6px]">
                {/* A little wider than the frame, so it can lean with the pointer without showing its edge. */}
                <img
                  src={portrait}
                  alt="Rajath Hegde in amber sunglasses and a brown shirt with white embroidery"
                  width={828}
                  height={1144}
                  loading="lazy"
                  decoding="async"
                  className="relative -left-[3%] block h-auto w-[106%] max-w-none"
                  style={{ transform: "translateX(calc(var(--px, 0) * 7px))" }}
                />
              </div>
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-[6px] bg-ink" />
            </div>
          </div>

          <div>
            <p className="text-[clamp(1.45rem,2.3vw,2rem)] font-bold leading-[1.24]" data-reveal>
              {STATEMENT}
            </p>
            <div className="mt-8 max-w-[40rem] space-y-4 text-[1.08rem]">
              <p data-reveal>
                I'm an MCA student at AMC Engineering College in Bengaluru. Most of what I build starts with a problem I can
                see around me: a department that needs to run exams online, a lab that needs one place to write and review
                code, and my own need for a private place to keep notes and recordings.
              </p>
              <p data-reveal>
                Before code took over, I spent a few years editing video and designing for small brands. That work still
                shapes how I build software. I care about pacing, clear language and how a screen feels to the person using
                it, as much as I care about tests and data that never gets lost.
              </p>
            </div>

            <dl className="mt-10 grid gap-x-4 gap-y-8 sm:grid-cols-2">
              {answers.map((x, i) => (
                <div key={x.q} data-reveal className={i % 2 ? "sm:translate-y-6" : undefined}>
                  <dt className="pl-1 text-[1.02rem] font-bold">{x.q}</dt>
                  <dd className={`relative mt-2 rounded-[22px] px-5 py-4 text-[1.05rem] font-semibold leading-snug ${x.cls}`}>
                    <svg aria-hidden viewBox="0 0 30 22" className="absolute -top-[14px] left-7 h-[18px] w-[26px]">
                      <path d="M2 22 L6 0 L28 22 Z" fill="currentColor" className={x.tail} />
                    </svg>
                    {x.a}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-16 grid gap-8 sm:grid-cols-2">
              {(
                [
                  ["Technical interests", interests.technical],
                  ["Away from the editor", interests.creative],
                ] as const
              ).map(([title, list]) => (
                <div key={title} data-reveal>
                  <h3 className="text-lg font-extrabold">{title}</h3>
                  <p className="mt-2 leading-relaxed">{list.join(", ")}.</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Tear side="bottom" seed={8} className="text-cream" />
    </section>
  );
}

export default function About() {
  return (
    <>
      <Story />
      <Meet />
    </>
  );
}
