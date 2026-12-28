import { Link } from "react-router-dom";
import { profile } from "@/data/profile";

const LINK = "link inline-flex min-h-[44px] items-center";

export default function SiteFooter() {
  return (
    <footer className="relative z-[2] -mt-px bg-ink">
      <div className="gutter flex flex-col gap-3 py-7 text-[0.95rem] md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, Three.js and GSAP.
        </p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <a className={LINK} href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className={LINK} href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className={LINK} href={`mailto:${profile.email}`}>
              Email
            </a>
          </li>
          <li>
            <Link className={LINK} to="/#projects">
              Projects
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
