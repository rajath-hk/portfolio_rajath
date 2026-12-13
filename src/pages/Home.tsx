import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Creative from "@/components/sections/Creative";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import { useRefreshOnLoad } from "@/lib/motion";
import { usePageMeta } from "@/lib/meta";

export default function Home() {
  usePageMeta({
    title: "Rajath Hegde | Software Developer and MCA Student",
    description:
      "Rajath Hegde, software developer and MCA student. Projects include MemoGraph, CampusQuiz and a Virtual Programming Lab.",
  });
  useRefreshOnLoad();

  return (
    <>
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
