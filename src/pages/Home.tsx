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

export default function Home() {
  usePageMeta({
    title: "Rajath Hegde | Software Developer and MCA Student",
    description:
      "Rajath Hegde, software developer and MCA student. Projects include MemoGraph, CampusQuiz and a Virtual Programming Lab.",
  });
  useRefreshOnLoad();
  usePageMotion();

  return (
    <>
      <Ambient />
      {/* One 3D scene for the whole page: it starts beside the name and travels behind every section. */}
      <div data-scene aria-hidden className="pointer-events-none fixed inset-0 -z-10">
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
