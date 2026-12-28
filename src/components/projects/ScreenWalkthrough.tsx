import type { Project } from "@/data/projects";
import { LaptopFrame } from "@/components/ui-kit/Comic";
import { cn } from "@/lib/utils";

/** The project's screens, each in the site's laptop with its caption beside it, alternating sides. */
export function ScreenWalkthrough({ project }: { project: Project }) {
  return (
    <div className="mt-12 space-y-16 md:space-y-24">
      {project.screenshots.map((s, i) => {
        // "Title: detail" captions become a short headline and a line of text.
        const [head, ...rest] = s.caption.split(": ");
        return (
          <figure key={s.caption} data-reveal className={cn("grid items-center gap-6 lg:gap-14", i % 2 ? "lg:grid-cols-[4fr_8fr]" : "lg:grid-cols-[8fr_4fr]")}>
            <LaptopFrame className={cn("mx-[3%]", i % 2 && "lg:order-2")}>
              <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" className="block h-auto w-full" />
            </LaptopFrame>
            <figcaption className={cn(i % 2 && "lg:order-1")}>
              {rest.length ? (
                <>
                  <span className="shout block text-mid">{head}</span>
                  <span className="mt-2 block max-w-[26rem] text-lg leading-snug">{rest.join(": ")[0].toUpperCase() + rest.join(": ").slice(1)}</span>
                </>
              ) : (
                <span className="block max-w-[26rem] text-xl font-bold leading-snug">{s.caption}</span>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
