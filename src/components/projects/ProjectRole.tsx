import type { CaseStudy, UiText } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";

export default function ProjectRole({
  project,
  ui,
  labels,
}: {
  project: CaseStudy;
  ui: UiText;
  labels: ProjectLabels;
}) {
  const roleText = project.resultBlock?.roleText || project.role;
  const roleParagraphs =
    project.roleDetails ?? (project.resultBlock?.roleIntro ? [project.resultBlock.roleIntro] : [roleText]);
  const scopeText = project.resultBlock
    ? project.resultBlock.scaleText
    : `${ui.metaTeam}: ${project.team}. ${ui.metaTimeline}: ${project.timeline}.`;
  return (
    <section className="project-role" aria-label={`${project.title} — ${labels.roleTitle}`}>
      <article className="project-role-card">
        <p className="meta-label">{labels.myRole}</p>
        {roleParagraphs.map((item) => (
          <p key={item}>{item}</p>
        ))}
        {project.resultBlock?.roleItems?.length ? (
          <ul className="project-result-list project-bullet-list">
            {project.resultBlock.roleItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </article>
      <article className="project-role-card">
        <p className="meta-label">{labels.scope}</p>
        {project.scopeDetails?.length ? (
          project.scopeDetails.map((section) => (
            <div className="project-scope-section" key={`${section.title ?? "scope"}-${section.text ?? "items"}`}>
              {section.title ? <p className="project-scope-title">{section.title}</p> : null}
              {section.text ? <p>{section.text}</p> : null}
              {section.items?.length ? (
                <ul className="project-result-list project-check-list">
                  {section.items.map((item) => (
                    <li key={`${item.label ?? ""}-${item.text}`}>
                      {item.label ? (
                        <>
                          <span className="meta-label">{item.label}:</span> {item.text}
                        </>
                      ) : (
                        item.text
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))
        ) : (
          <>
            <p>{scopeText}</p>
            {project.resultBlock?.scaleNotes?.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </>
        )}
      </article>
    </section>
  );
}
