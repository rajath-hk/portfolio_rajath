import quizSignin from "@/assets/projects/campusquiz-signin.webp";
import quizImport from "@/assets/projects/campusquiz-import.webp";
import quizPublish from "@/assets/projects/campusquiz-publish.webp";
import mgAsk from "@/assets/projects/memograph-ask.webp";
import mgGraph from "@/assets/projects/memograph-graph.webp";
import mgReview from "@/assets/projects/memograph-review.webp";
import mgRecord from "@/assets/projects/memograph-record.webp";
import vplEditor from "@/assets/projects/vpl-editor.webp";
import vplQuestions from "@/assets/projects/vpl-teacher-questions.webp";
import vplDashboard from "@/assets/projects/vpl-teacher-dashboard.webp";

/**
 * Project facts were taken from each project's own source: README, package manifests,
 * Prisma schema, route files, git history and status documents (checked 2026-12-13).
 * Screenshots are real captures of each running application; `screensNote` says where
 * they came from. Nothing is mocked up. MemoGraph's graph labels are blurred because the
 * capture came from a personal test archive.
 */

export type Screenshot = { src: string; alt: string; caption: string; width: number; height: number };

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  kind: string;
  year: string;
  status: { label: string; tone: "live" | "progress" | "pilot" };
  statusNote: string;
  stack: string[];
  features: string[];
  /** Ordered stages drawn as the project's architecture diagram. */
  pipeline: { label: string; detail: string }[];
  engineering: string[];
  screenshots: Screenshot[];
  /** Where the screenshots came from, shown under them. */
  screensNote?: string;
  github?: string;
  githubNote?: string;
  demo?: string;
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "memograph",
    title: "MemoGraph",
    tagline: "A private second brain that runs entirely on your own computer.",
    summary:
      "A local-first desktop app for notes and voice recordings. It transcribes audio on the device, answers questions about what you saved with cited sources, and organises people, projects and decisions into a knowledge graph you can explore in 3D.",
    kind: "Desktop application",
    year: "2026",
    status: { label: "v0.1.11, Windows build", tone: "progress" },
    statusNote:
      "Version 0.1.11 builds to a Windows installer. A design-system redesign and audit fixes are in progress on a separate branch.",
    stack: ["Tauri 2", "Rust", "React 19", "TypeScript", "Vite", "SQLite", "whisper.cpp", "Ollama", "Three.js", "TanStack Query"],
    features: [
      "Text notes and audio recordings stored in a local SQLite database",
      "Speech-to-text on the device with whisper.cpp; audio never leaves the machine",
      "Question answering through a local Ollama model, with source citations for every answer",
      "Structured extraction of people, projects, tasks, decisions and relationships, with a human review step before anything is saved",
      "Interactive 3D knowledge graph built with Three.js, with deep links to any node",
      "Calendar, tasks and a memory timeline",
      "Checksum-verified backups with preview, sandbox verification and safe live restore",
    ],
    pipeline: [
      { label: "Capture", detail: "Notes and microphone recordings" },
      { label: "Transcribe", detail: "whisper.cpp on the device" },
      { label: "Store", detail: "SQLite in WAL mode" },
      { label: "Extract", detail: "Entities and relations, reviewed by you" },
      { label: "Ask", detail: "Ollama answers with citations" },
    ],
    engineering: [
      "Rust backend exposed to the React UI through Tauri commands",
      "Tuned for low-end hardware: capped SQLite cache, covering indexes, query limits and paused background polling",
      "No telemetry, no cloud sync; models download only when requested in Settings",
      "Single-instance guard, accessible dialogs, keyboard shortcuts and Windows High Contrast support",
      "Unit and component tests with Jest, plus documented QA audits",
    ],
    screenshots: [
      {
        src: mgAsk,
        alt: "Ask MemoGraph answering a question about project decisions, with numbered sources from recordings listed under the answer",
        caption: "Ask your archive: answers cite the recordings and notes they came from",
        width: 1366,
        height: 1000,
      },
      {
        src: mgGraph,
        alt: "MemoGraph knowledge graph view with coloured entity nodes and relationships, node labels blurred",
        caption: "Knowledge graph of people, projects and decisions (labels blurred for privacy)",
        width: 1366,
        height: 800,
      },
      {
        src: mgReview,
        alt: "MemoGraph review center showing a detected conflict between two extracted memories, with merge and keep options",
        caption: "Review center: conflicting or duplicate memories wait for your decision",
        width: 1366,
        height: 800,
      },
      {
        src: mgRecord,
        alt: "MemoGraph recording screen with audio source, local Whisper engine and English or Hindi language options",
        caption: "Recording runs locally with whisper.cpp, in English, Hindi or both",
        width: 1366,
        height: 800,
      },
    ],
    screensNote: "Captured from the Windows build for the project report.",
    github: "https://github.com/rajath-hk/MemoGraph",
    accent: "#3EE7F4",
  },
  {
    slug: "campusquiz",
    title: "CampusQuiz",
    tagline: "Online quizzes and examinations for a college department.",
    summary:
      "Teachers build a quiz, publish it and share a link. Students enter with their name and register number, which is checked against the college roster, then take a timed exam that is marked automatically. Teachers watch results arrive live and export them.",
    kind: "Full-stack web platform",
    year: "2026",
    status: { label: "Feature-complete, pilot pending", tone: "pilot" },
    statusNote:
      "The examination workflow is complete and tested locally, with the production configuration running on the department server PC. Public deployment is waiting on the hosting and domain steps.",
    stack: ["NestJS 11", "Prisma 6", "PostgreSQL", "React 19", "Vite", "Tailwind CSS 4", "Zod", "Docker", "k6"],
    features: [
      "Question bank with single choice, multi-select, true/false and short answer questions",
      "Excel and CSV import for questions and student rosters, with row-level error reports before anything is saved",
      "Five-step quiz builder, readiness checks and frozen published versions",
      "Shareable exam links with roster checks, revoke, regenerate, close now and extend",
      "Server-side timer, autosave with acknowledgement, refresh recovery and safe submit",
      "Full-screen and tab-switch monitoring during the exam",
      "Live results, manual evaluation for short answers, and CSV or Excel export",
    ],
    pipeline: [
      { label: "Build", detail: "Questions, rules, eligibility" },
      { label: "Publish", detail: "Frozen version and exam link" },
      { label: "Enter", detail: "Roster-checked student entry" },
      { label: "Attempt", detail: "Server timer and autosave" },
      { label: "Results", detail: "Auto-marking and export" },
    ],
    engineering: [
      "Server-side sessions, CSRF protection, origin checks, rate limits and an audit log",
      "Answer keys are never sent to the student's browser",
      "188 API integration tests against a real PostgreSQL database, plus unit and browser tests",
      "Local k6 load test from 10 to 300 students with no failed requests and no lost answers",
      "Additive-only database migrations with a verified backup before each one",
    ],
    screenshots: [
      {
        src: quizPublish,
        alt: "CampusQuiz quiz builder on its final review step, summarising marks, schedule and eligible students",
        caption: "Review and publish step of the quiz builder",
        width: 1023,
        height: 1058,
      },
      {
        src: quizImport,
        alt: "CampusQuiz question import screen matching spreadsheet columns to the question template",
        caption: "Question import: columns are matched and checked before any row is saved",
        width: 1280,
        height: 860,
      },
      {
        src: quizSignin,
        alt: "CampusQuiz staff sign-in page with an answer-sheet illustration",
        caption: "Staff sign-in. Students never sign in; they enter through the exam link",
        width: 1440,
        height: 900,
      },
    ],
    screensNote: "Captured from the running application with test data.",
    githubNote: "Source is private while the department pilot is prepared.",
    accent: "#4D7CFF",
  },
  {
    slug: "virtual-programming-lab",
    title: "Virtual Programming Lab",
    tagline: "A browser-based programming lab for students, teachers and admins.",
    summary:
      "Teachers publish programming assignments, students write and run code in a VS Code style editor in the browser, and teachers review each submission with feedback. Built for the lab sessions at AMC Engineering College.",
    kind: "Full-stack web platform",
    year: "2026",
    status: { label: "In development", tone: "progress" },
    statusNote: "Core student, teacher and admin flows work locally. Development is ongoing.",
    stack: ["Next.js 14", "TypeScript", "Prisma", "SQLite", "NextAuth.js", "Monaco Editor", "Tailwind CSS", "shadcn/ui"],
    features: [
      "Separate portals for admins, teachers and students, with role-based access",
      "Programs made of multiple questions, including bulk question upload",
      "Monaco editor, the editor behind VS Code, with syntax highlighting",
      "Code execution for Python, JavaScript, TypeScript, Java, C, C++, Rust and Go",
      "Submission review with approve, reject and written feedback",
      "Tab-switch tracking, activity log and a live analytics stream for admins",
      "Department and user management, including bulk user import",
    ],
    pipeline: [
      { label: "Assign", detail: "Teacher creates a program" },
      { label: "Write", detail: "Monaco editor in the browser" },
      { label: "Run", detail: "Execute in 8 languages" },
      { label: "Submit", detail: "Code and output saved" },
      { label: "Review", detail: "Approve, reject, feedback" },
    ],
    engineering: [
      "Next.js App Router with route handlers for each role's API",
      "Prisma schema covering users, departments, programs, questions, submissions and activity logs",
      "Credentials authentication with NextAuth.js; students sign in with their roll number",
      "Server-sent events for the live admin analytics view",
    ],
    screenshots: [
      {
        src: vplEditor,
        alt: "Student view of a Python networking question beside the Monaco code editor, with a notice that a tab switch was logged",
        caption: "Student workspace: the question, the editor, and a logged tab switch",
        width: 1440,
        height: 900,
      },
      {
        src: vplQuestions,
        alt: "Teacher view of the Network Simulation program listing its questions with difficulty, starter code and submission counts",
        caption: "Teachers manage each program's questions, starter code and bulk uploads",
        width: 1440,
        height: 900,
      },
      {
        src: vplDashboard,
        alt: "Teacher dashboard with counts of programs, questions, submissions and students",
        caption: "Teacher dashboard",
        width: 1440,
        height: 900,
      },
    ],
    screensNote: "Captured from the running app with its own demo seed data.",
    github: "https://github.com/rajath-hk/lab-program",
    accent: "#A06BFF",
  },
];

/** Earlier work, linked to public repositories. Descriptions come from the owner's resume. */
export const archive = [
  {
    title: "Online Classroom Platform",
    detail: "Learning platform with student and instructor roles, real-time messaging and attendance tracking.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Socket.IO", "JWT"],
    github: "https://github.com/rajath-hk/Online-Classroom-Platform",
  },
  {
    title: "HegdeOS",
    detail: "A desktop-style portfolio in the browser with draggable windows, built-in apps and Playwright tests.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Playwright"],
    github: "https://github.com/rajath-hk/HegdeOS",
  },
  {
    title: "MGME AR",
    detail: "Augmented reality app with marker-based tracking and interactive 3D overlays for Android.",
    stack: ["Unity", "C#", "Vuforia", "ARCore"],
    github: "https://github.com/rajath-hk/MGME_AR_BY_RAJATH",
  },
  {
    title: "AI Chatbot",
    detail: "Conversational assistant connecting a chat interface to language model APIs.",
    stack: ["Python", "LLM APIs"],
    github: "https://github.com/rajath-hk/AI-Chatbot",
  },
];

export const getProject = (slug: string | undefined) => projects.find((p) => p.slug === slug);
