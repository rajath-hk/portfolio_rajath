import { useCallback, useRef } from "react";
import Sky from "@/components/layout/Sky";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Creative from "@/components/sections/Creative";
import Education from "@/components/sections/Education";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import World from "@/components/world/World";
import { useChapters } from "@/lib/chapters";
import { usePageMeta } from "@/lib/meta";
import { useRefreshOnLoad } from "@/lib/motion";
import { useWorldInput } from "@/lib/worldInput";

/**
 * One story in five 3D chapters (hero, about, skills, projects, contact) with
 * flat comic pages between them. The sky and the 3D world are fixed behind the
 * page; each chapter keeps an empty area for its scene (data-stage).
 */
export default function Home() {
  usePageMeta({
    title: "Rajath Hegde | Software Developer",
    description:
      "Rajath Hegde, software developer and MCA student. I build practical digital experiences through software engineering, thoughtful design, and continuous experimentation.",
  });
  useRefreshOnLoad();
  useWorldInput();
  const world = useRef<{ setRunning: (on: boolean) => void }>(null);
  // Nothing is drawn while only flat sections are on screen.
  useChapters(useCallback((visible: boolean) => world.current?.setRunning(visible), []));

  return (
    <>
      <Sky />
      <World ref={world} />
      <div className="relative z-[2] overflow-x-clip">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Creative />
        <Education />
        <Contact />
      </div>
    </>
  );
}
