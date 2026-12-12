import type { CaseStudy, Language, Profile, UiText } from "../data/portfolio";
import { projectLabels } from "../data/projectLabels";
import { useArtifactGallery } from "../hooks/useArtifactGallery";
import ProjectCase from "./projects/ProjectCase";
import ArtifactGallery from "./projects/ArtifactGallery";
import ProjectsActions from "./projects/ProjectsActions";

type ProjectsPageProps = {
  caseStudies: CaseStudy[];
  ui: UiText;
  language: Language;
  profile: Profile;
};

export default function ProjectsPage({ caseStudies, ui, language, profile }: ProjectsPageProps) {
  const labels = projectLabels[language];
  const gallery = useArtifactGallery();
  return (
    <>
      <main className="projects-page">
        <section className="projects-hero card" aria-label={labels.overview}>
          {ui.projectsOverline ? <p className="overline">{ui.projectsOverline}</p> : null}
          <h1>{ui.projectsTitle}</h1>
          <p className="projects-lead">{ui.projectsLead}</p>
        </section>

        <section className="projects-expanded" aria-label={labels.expandedCards}>
          {caseStudies.map((project) => (
            <ProjectCase
              key={project.id}
              project={project}
              ui={ui}
              labels={labels}
              suspended={Boolean(gallery.selection)}
              onOpen={gallery.open}
            />
          ))}
        </section>
        <ProjectsActions profile={profile} labels={labels} />
      </main>
      <ArtifactGallery gallery={gallery} labels={labels} />
    </>
  );
}
