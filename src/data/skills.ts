/**
 * Only technologies backed by a project's source code or the owner's resume.
 * `usedIn` links a technology to project slugs (see projects.ts) so visitors can
 * see where it was actually used. No proficiency percentages are shown on purpose.
 */

export type Skill = { name: string; usedIn?: string[] };
export type SkillGroup = { id: string; title: string; blurb: string; skills: Skill[] };

const MG = "memograph";
const CQ = "campusquiz";
const VPL = "virtual-programming-lab";

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    blurb: "TypeScript day to day, Rust and Python where the problem calls for them.",
    skills: [
      { name: "TypeScript", usedIn: [MG, CQ, VPL] },
      { name: "JavaScript", usedIn: [MG, CQ, VPL] },
      { name: "Rust", usedIn: [MG] },
      { name: "Python" },
      { name: "SQL", usedIn: [MG, CQ, VPL] },
      { name: "Java" },
      { name: "C / C++" },
      { name: "C#" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Interfaces that stay fast and accessible on ordinary hardware.",
    skills: [
      { name: "React", usedIn: [MG, CQ, VPL] },
      { name: "Next.js", usedIn: [VPL] },
      { name: "Vite", usedIn: [MG, CQ] },
      { name: "Tailwind CSS", usedIn: [MG, CQ, VPL] },
      { name: "Three.js", usedIn: [MG] },
      { name: "shadcn/ui", usedIn: [VPL] },
      { name: "Monaco Editor", usedIn: [VPL] },
      { name: "Framer Motion" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    blurb: "APIs with real sessions, validation and audit trails.",
    skills: [
      { name: "NestJS", usedIn: [CQ] },
      { name: "Node.js", usedIn: [CQ, VPL] },
      { name: "Tauri", usedIn: [MG] },
      { name: "NextAuth.js", usedIn: [VPL] },
      { name: "Express" },
      { name: "Socket.IO" },
      { name: "Zod", usedIn: [CQ] },
      { name: "REST APIs", usedIn: [CQ, VPL] },
    ],
  },
  {
    id: "data",
    title: "Databases",
    blurb: "Relational first, with migrations that never reset data.",
    skills: [
      { name: "PostgreSQL", usedIn: [CQ] },
      { name: "SQLite", usedIn: [MG, VPL] },
      { name: "Prisma", usedIn: [CQ, VPL] },
      { name: "MongoDB" },
      { name: "MySQL" },
    ],
  },
  {
    id: "tools",
    title: "Tools and platforms",
    blurb: "Testing, local AI and the plumbing that gets software running.",
    skills: [
      { name: "Git and GitHub Actions" },
      { name: "Docker", usedIn: [CQ] },
      { name: "Ollama", usedIn: [MG] },
      { name: "whisper.cpp", usedIn: [MG] },
      { name: "Jest and Vitest", usedIn: [MG, CQ] },
      { name: "Playwright", usedIn: [CQ] },
      { name: "k6 load testing", usedIn: [CQ] },
      { name: "Unity" },
      { name: "Linux" },
    ],
  },
  {
    id: "creative",
    title: "Creative",
    blurb: "The other half of the toolkit, covered further down the page.",
    skills: [
      { name: "Premiere Pro" },
      { name: "After Effects" },
      { name: "Photoshop" },
      { name: "Figma" },
      { name: "Blender" },
    ],
  },
];
