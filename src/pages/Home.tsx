import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Creative from "@/components/sections/Creative";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import Ambient from "@/components/layout/Ambient";
import HeroVisual from "@/components/three/HeroVisual";
import { useRefreshOnLoad } from "@/lib/motion";
import { usePageMotion } from "@/lib/pageMotion";
import { usePageMeta } from "@/lib/meta";
import { useSceneStage } from "@/lib/sceneStage";

export default function Home() {
  usePageMeta({
    title: "Rajath Hegde | Software Developer",
    description:
      "Rajath Hegde, software developer and MCA student. I build practical digital experiences through software engineering, thoughtful design, and continuous experimentation.",
  });
  useRefreshOnLoad();
  usePageMotion();
  useSceneStage();

  return (
    <>
      <Ambient />
      {/* One 3D scene for the whole page: it starts beside the name, travels with the visitor through the empty space beside the content, and changes formation in every chapter. */}
      {/* It floats above the content (below the nav and menus) and never takes clicks. */}
      <div data-scene aria-hidden className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-700 [transition-timing-function:var(--ease-out)]">
        <div data-scene-inner className="h-full w-full">
          <HeroVisual />
        </div>
      </div>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Creative />
      <Education />
      <Contact />
    </>
  );
}
