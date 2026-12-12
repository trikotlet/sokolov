import type { CaseStudy } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";

const projectTechTags = ["React", "Vue", "Python", "Go", "GitLab", "Docker"];

export default function ProjectTechnologies({ project, labels }: { project: CaseStudy; labels: ProjectLabels }) {
  const techTags = project.techTags ?? projectTechTags;
  return (
    <section className="project-tech-cloud" aria-label={`${project.title} — ${labels.technologies}`}>
      {techTags.map((tag) => (
        <span className="project-tag" key={`${project.title}-${tag}`}>
          {tag}
        </span>
      ))}
    </section>
  );
}
