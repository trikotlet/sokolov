import type { Profile } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";
import ArrowIcon from "../ArrowIcon";

export default function ProjectsActions({ profile, labels }: { profile: Profile; labels: ProjectLabels }) {
  return (
    <section className="projects-actions">
      <button
        type="button"
        className="projects-to-top card"
        onClick={() => {
          const prefersReducedMotion =
            typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        }}
      >
        <span>{labels.toTop}</span>
        <ArrowIcon direction="up" />
      </button>

      <a
        className="projects-to-top projects-to-call card"
        href={profile.callLink}
        target="_blank"
        rel="noreferrer noopener"
      >
        <span>{profile.callToAction}</span>
        <ArrowIcon direction="up-right" />
      </a>
    </section>
  );
}
