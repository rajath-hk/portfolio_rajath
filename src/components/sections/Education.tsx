import { useRef } from "react";
import { Shout, Tear } from "@/components/ui-kit/Comic";
import { education, profile } from "@/data/profile";
import { useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Oldest first, so the steps climb to where I am now. */
const steps = [...education].reverse();
const STEP = [
  { bg: "bg-[#1b6f55] text-cream", rise: "lg:mt-36" },
  { bg: "bg-[#24936e] text-ink", rise: "lg:mt-24" },
  { bg: "bg-mint text-ink", rise: "lg:mt-12" },
  { bg: "bg-sun text-ink", rise: "" },
];
const BUBBLE = ["bg-sun", "bg-coral", "bg-cream", "bg-lilac", "bg-pink", "bg-mint"];

export default function Education() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} data-solid id="education" aria-labelledby="education-title" className="tear-b relative z-[3] bg-[#0c3b3a] pb-24 pt-24 md:pb-32 md:pt-32">
      <Tear side="top" seed={41} line="#fff3dd" className="text-[#0c3b3a]" />
      <div className="gutter">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <Shout id="education-title" text="Kundapura to" accent="Bengaluru" className="text-huge" />
          <p className="max-w-[28rem] text-lg" data-reveal>
            From a science stream in Kundapura to a master's in computer applications in Bengaluru.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:items-end lg:gap-3">
          {steps.map((e, i) => (
            <li key={e.degree} data-reveal className="h-full">
              <div className={cn("flex min-h-[250px] flex-col p-7 pb-9 lg:min-h-[430px]", ["cut-b", "cut-d", "cut-c", "cut-a"][i % 4], STEP[i].bg, STEP[i].rise)}>
                <p className="shout text-[2.6rem] leading-none lg:text-[clamp(2.2rem,3.3vw,3.2rem)]">{e.current ? "Now" : e.period.replace("Completed ", "")}</p>
                <div className="mt-auto pt-8">
                  <h3 className="text-xl font-extrabold leading-tight">{e.degree}</h3>
                  <p className="mt-1.5 font-semibold leading-snug">{e.institution}</p>
                  <p className="mt-1 text-[0.95rem]">{e.period}</p>
                  {e.detail && <p className="mt-3 text-[0.98rem] leading-snug">{e.detail}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid items-center gap-8 lg:mt-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <Shout as="h3" text="Six" accent="languages" className="max-w-[9ch] text-big" />
          <dl className="flex flex-wrap gap-x-4 gap-y-9">
            {profile.languages.map((l, i) => (
              <div key={l.name} data-reveal className={i % 2 ? "md:translate-y-5" : undefined}>
                <div
                  className={cn("relative rounded-[26px] px-6 py-3.5 text-ink", BUBBLE[i % BUBBLE.length])}
                  style={{ animation: `bob ${5 + (i % 3)}s var(--ease-in-out) ${-i * 0.8}s infinite` }}
                >
                  <dt className="shout text-[1.9rem] leading-tight">{l.name}</dt>
                  <dd className="font-semibold">{l.level}</dd>
                  <span aria-hidden className={cn("absolute -bottom-3 left-8 h-6 w-7 [clip-path:polygon(0_0,100%_0,18%_100%)]", BUBBLE[i % BUBBLE.length])} />
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Tear side="bottom" seed={46} line="#fff3dd" className="text-[#0c3b3a]" />
    </section>
  );
}
