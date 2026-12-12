import "./ProjectCase.css";
import type { CaseStudy, UiText } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";
import { getProjectAnchor } from "../../utils/projectAnchor";
import { getProjectArtifacts, type Artifacts } from "../../utils/projectArtifacts";
import ProjectStory from "./ProjectStory";
import ProjectRole from "./ProjectRole";
import ProjectDetails from "./ProjectDetails";
import ProjectTechnologies from "./ProjectTechnologies";
import ProjectMedia from "./ProjectMedia";

type Props = {
  project: CaseStudy;
  ui: UiText;
  labels: ProjectLabels;
  suspended: boolean;
  onOpen: (artifacts: Artifacts) => void;
};

export default function ProjectCase({ project, ui, labels, suspended, onOpen }: Props) {
  const artifacts = getProjectArtifacts(project, labels);
  return (
    <article
      className="project-expanded card"
      tabIndex={-1}
      aria-label={project.title}
      id={getProjectAnchor(project.id)}
    >
      <ProjectMedia artifact={artifacts[0]} labels={labels} suspended={suspended} onOpen={() => onOpen(artifacts)} />
      <div className="project-expanded-content">
        <h2>{project.title}</h2>
        <p className="project-summary">{project.summary}</p>
        {project.starBlock ? (
          <div className="project-flow project-story" data-layout={project.layout}>
            <ProjectStory project={project} story={project.starBlock} labels={labels} />
            <ProjectRole project={project} ui={ui} labels={labels} />
          </div>
        ) : (
          <ProjectDetails project={project} ui={ui} labels={labels} />
        )}
        <ProjectTechnologies project={project} labels={labels} />
      </div>
    </article>
  );
}
