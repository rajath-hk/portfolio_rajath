import type { CSSProperties } from "react";

/** Four ranges of hills, back to front. Colours come from --sky-1..4 (index.css), which follow the chapter on screen. */
const RANGES = [
  { d: "M0 150 L118 122 L236 138 L372 96 L520 142 L655 108 L812 150 L968 104 L1118 136 L1262 92 L1440 134 V900 H0Z", depth: -5 },
  { d: "M0 318 L94 292 L262 334 L398 270 L566 312 L702 286 L884 340 L1024 278 L1190 316 L1338 264 L1440 298 V900 H0Z", depth: -10 },
  { d: "M0 470 L150 512 L306 438 L442 486 L618 452 L760 520 L930 442 L1080 498 L1236 456 L1370 508 L1440 474 V900 H0Z", depth: -17 },
  { d: "M0 700 L132 664 L288 716 L470 652 L612 700 L796 668 L952 728 L1128 660 L1290 706 L1440 676 V900 H0Z", depth: -26 },
];

/** The backdrop behind the 3D world and the project pages. The hills lean away from the pointer. */
export default function Sky() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ background: "var(--sky-0)" }}>
      {RANGES.map((r, i) => (
        <svg
          key={i}
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute -left-[4%] top-0 h-full w-[108%]"
          style={{ transform: `translate3d(calc(var(--px, 0) * ${r.depth}px), calc(var(--py, 0) * ${r.depth * 0.4}px), 0)` } as CSSProperties}
        >
          <path d={r.d} style={{ fill: `var(--sky-${i + 1})` }} />
        </svg>
      ))}
    </div>
  );
}
