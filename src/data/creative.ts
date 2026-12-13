/**
 * Creative disciplines and tools come from the owner's resume and work history.
 *
 * Gallery: add real work here. Put files in src/assets/creative/ and import them, e.g.
 *   import reel from "@/assets/creative/reel-poster.webp";
 *   { title: "Course intro edit", discipline: "video", image: reel, video: "https://...mp4", year: "2025" }
 * The gallery only renders when this list has entries, so nothing fake is ever shown.
 */

export type DisciplineId = "video" | "photo" | "animation" | "design" | "writing";

export type Discipline = {
  id: DisciplineId;
  title: string;
  description: string;
  tools: string[];
};

export const disciplines: Discipline[] = [
  {
    id: "video",
    title: "Video editing",
    description:
      "Course and tutorial edits for MOV Agency: pacing a lesson, cutting to the point, and adding motion where it helps a concept land.",
    tools: ["Premiere Pro", "After Effects", "DaVinci Resolve"],
  },
  {
    id: "animation",
    title: "Animation",
    description: "Custom explainer animation and motion graphics for lessons and social content.",
    tools: ["After Effects", "Clip Studio Paint", "Moho"],
  },
  {
    id: "photo",
    title: "Photo editing",
    description: "Retouching and colour work for photography and campaign graphics.",
    tools: ["Photoshop"],
  },
  {
    id: "design",
    title: "Graphic design",
    description: "Visual identity, social graphics and event material for small brands.",
    tools: ["Photoshop", "Illustrator", "Figma"],
  },
  {
    id: "writing",
    title: "Script writing",
    description: "Scripts and content flow for educational videos, written with the instructor before the edit starts.",
    tools: [],
  },
];

export type CreativeWork = {
  title: string;
  discipline: DisciplineId;
  image: string;
  video?: string;
  year?: string;
  description?: string;
};

export const creativeWorks: CreativeWork[] = [];
