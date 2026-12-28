/**
 * Personal facts shown on the site. Sources: Documents/Rajath_Hegde_Resume.pdf (June 2026),
 * rajath-rxresu-resume.json and the owner's confirmation on 2026-12-13 (email spelling,
 * education details, no public resume download).
 */

export const profile = {
  name: "Rajath Hegde",
  role: "Software Developer",
  intro:
    "I build practical digital experiences through software engineering, thoughtful design, and continuous experimentation.",
  location: "Bengaluru, Karnataka",
  email: "rajathhegde71@gmail.com",
  github: "https://github.com/rajath-hk",
  githubHandle: "rajath-hk",
  linkedin: "https://www.linkedin.com/in/rajath-hegde-1742462ab",
  /** Formspree endpoint used by the contact form (existing, working endpoint). */
  formEndpoint: "https://formspree.io/f/mangjevd",
  /** The owner chose not to publish the resume PDF; it is requested through the form. */
  resumeUrl: null as string | null,
  languages: [
    { name: "Kannada", level: "Native" },
    { name: "Konkani", level: "Native" },
    { name: "English", level: "Fluent" },
    { name: "Hindi", level: "Fluent" },
    { name: "Tulu", level: "Receptive" },
    { name: "Japanese", level: "Beginner" },
  ],
  interests: ["Animation", "Photography", "Music production", "Cajon", "Open source", "Gaming"],
};

export type EducationEntry = {
  degree: string;
  institution: string;
  period: string;
  detail?: string;
  current?: boolean;
};

export const education: EducationEntry[] = [
  {
    degree: "Master of Computer Applications (MCA)",
    institution: "AMC Engineering College, Bengaluru",
    period: "In progress",
    detail:
      "Current program. MemoGraph, CampusQuiz and the Virtual Programming Lab were built alongside it in 2026.",
    current: true,
  },
  {
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "MGM Evening College, Udupi",
    period: "Completed 2024",
    detail: "CGPA 7.48. Coursework in data structures, DBMS, object-oriented programming and software engineering.",
  },
  {
    degree: "Pre-University Course, PCMC (Science)",
    institution: "Bhandarkar's College PU, Kundapura",
    period: "Completed 2021",
  },
  {
    degree: "SSLC",
    institution: "Karnataka Public School, Kundapura",
    period: "Completed 2019",
  },
];
