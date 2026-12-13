import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * Splits text into masked words and characters for reveal animations.
 * Screen readers get the plain string; the split spans are hidden from them.
 */
export function SplitText({
  text,
  className,
  charClassName = "split-char",
  by = "char",
}: {
  text: string;
  className?: string;
  charClassName?: string;
  by?: "char" | "word";
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
            {by === "word" ? (
              <span className={cn("inline-block will-change-transform", charClassName)}>{word}</span>
            ) : (
              word.split("").map((ch, ci) => (
                <span key={ci} className={cn("inline-block will-change-transform", charClassName)}>
                  {ch}
                </span>
              ))
            )}
          </span>
          {wi < words.length - 1 && <span aria-hidden> </span>}
        </Fragment>
      ))}
    </span>
  );
}
