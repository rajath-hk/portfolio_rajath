# Rajath Hegde, portfolio

A comic-style portfolio told in five scroll-driven 3D chapters, built with Vite, React,
TypeScript, Tailwind CSS, three.js, GSAP ScrollTrigger and Lenis.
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

## How the page works

- **Chapters and flat pages.** Hero, About, Skills, Projects and Contact are 3D chapters, marked
  `data-chapter` (all but Contact hold still while they play). Flat comic sections with torn edges
  sit between them.
- **One 3D world.** `src/components/world/scene.ts` draws everything on one canvas behind the page,
  and `shapes.ts` builds the models in code (there are no model files). The laptop opens in the
  hero, lands on the desk in About, and comes back in Projects.
- **Each scene has its own space.** A chapter leaves an empty `data-stage` area and the scene fits
  itself inside it, so the 3D does not sit on the text.
- **Scrolling does not re-render React.** `src/lib/chapters.ts` writes the scroll progress into
  `src/components/world/state.ts`, which the scene reads every frame. Components that need it
  subscribe with `onChapter`.
- **It answers the visitor.** `src/lib/worldInput.ts` handles the pointer, clicks (sparks), dragging
  the laptop, touch, and tilt on Android. Press and hold in the hero shows the next project.
  Filling in the contact form lights up the city.
- **Sky colours** follow the chapter through `data-sky` on `<html>` (see `src/index.css`).
- **Layouts.** The `wide:`, `narrow:` and `short:` Tailwind variants (`tailwind.config.ts`) arrange
  the chapters: side by side, stacked (phones and upright tablets), and phones on their side.
- **Page transitions.** `ProjectLink` / `useProjectNavigate` (`src/lib/transition.tsx`) use the
  View Transitions API so a project title morphs into the project page heading.

After changing `tailwind.config.ts`, restart `npm run dev` if new classes do not show up.

## Accessibility and performance

- Animations start on their own for every visitor; there is no on/off control, and the system
  "reduce motion" setting is not followed. To follow it, set `FOLLOW_SYSTEM_SETTING` to `true`
  in `src/lib/motion.tsx` (and restore the matching check in `index.html`).
- The 3D code (about 142 KB compressed) loads after the page. It is skipped without WebGL 2, on
  devices reporting 2 GB of memory or less, or with Data Saver on. If the device is too slow, the
  page lowers the resolution first and then switches to its flat version for the rest of the visit.
- Nothing is drawn while only flat sections are on screen, and all 3D memory is released when the
  visitor leaves the page.

## Checkpoints

These tags mark earlier versions of the site: `before-comic-redesign` (the monochrome design with the
3D sculpture) and `pre-redesign-checkpoint` (before that).
