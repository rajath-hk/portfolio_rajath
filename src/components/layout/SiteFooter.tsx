import { Link } from "react-router-dom";
import { profile } from "@/data/profile";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="container flex flex-col gap-6 py-10 text-sm text-haze md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, Three.js and GSAP.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-0 md:gap-y-2">
          <li>
            <a className="link-underline inline-flex min-h-[44px] items-center hover:text-paper md:min-h-0" href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="link-underline inline-flex min-h-[44px] items-center hover:text-paper md:min-h-0" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className="link-underline inline-flex min-h-[44px] items-center hover:text-paper md:min-h-0" href={`mailto:${profile.email}`}>
              Email
            </a>
          </li>
          <li>
            <Link className="link-underline inline-flex min-h-[44px] items-center hover:text-paper md:min-h-0" to="/#projects">
              Projects
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
