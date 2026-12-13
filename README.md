# Rajath Hegde, portfolio

A single-page portfolio with a scroll-driven 3D scene, built with Vite, React, TypeScript,
Tailwind CSS, three.js (react-three-fiber), GSAP ScrollTrigger and Lenis.
It deploys to GitHub Pages under `/portfolio_rajath/`.

## Run it

```sh
npm install
npm run dev       # http://localhost:8080
npm run build     # production build in dist/
npm run preview   # serve the build at /portfolio_rajath/
npm run lint
```

Pushing to `main` deploys through `.github/workflows/deploy.yml`.

## Where the content lives

| What | File |
| --- | --- |
| Name, links, email, contact form endpoint | `src/data/profile.ts` |
| Projects, their screenshots and notes | `src/data/projects.ts` (images in `src/assets/projects/`) |
| Skills and which projects use them | `src/data/skills.ts` |
| Creative work gallery | `src/data/creative.ts` (empty entries are not shown) |

Only add screenshots that come from the real application.

## How the motion works

- **One 3D scene for the whole home page.** `HeroVisual` loads `GraphSculpture` lazily into a fixed
  layer. The sculpture stands beside the name, then travels, turns and spreads as you scroll.
  `src/components/three/heroState.ts` is the shared state the scene reads every frame; nothing
  in it causes a React render.
- **Clickable hubs.** Five nodes of the sculpture carry labels (`HubLabels.tsx`) that open a
  project or jump to a section. They are real buttons, shown on tablet and desktop.
- **Pointer depth.** `usePageMotion` writes the pointer to `--px` / `--py`; any element with
  `data-depth` (and `--d` for strength) shifts with it. Do not put `data-depth` on an element
  GSAP animates: GSAP takes over the `translate` property.
- **Page transitions.** `ProjectLink` / `useProjectNavigate` (`src/lib/transition.tsx`) use the
  View Transitions API so a project title morphs into the project page heading.
- **Project pages** have a glow in the project's accent colour, and a pinned walkthrough of the
  screens on large screens (`ScreenWalkthrough.tsx`).

## Accessibility and performance

- Visitors can switch animations off with the pause button in the nav (or in the phone menu).
  The choice is stored as `rh-motion` in localStorage. Without a choice the system
  "reduce motion" setting decides. With motion off the page is fully readable and static.
- The 3D scene is skipped when WebGL is missing, on devices reporting 2 GB of memory or less,
  or with Data Saver on. If the frame rate stays under 24 fps it swaps itself for a static
  drawing for the rest of the visit.
- Three.js geometries, materials and textures are disposed when the scene unmounts.
- Text was checked against WCAG AA contrast on every page (normal text at least 4.5:1).

## Checkpoint

The tag `pre-redesign-checkpoint` marks the site before this redesign.
