import type { CaseStudy, UiText } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";

export default function ProjectDetails({
  project,
  ui,
  labels,
}: {
  project: CaseStudy;
  ui: UiText;
  labels: ProjectLabels;
}) {
  return (
    <>
      {project.resultBlock ? (
        <div className="project-meta-grid project-meta-stack">
          <div>
            <span className="meta-label">{labels.role}</span>
            <p>{project.resultBlock.roleText}</p>
          </div>
          {project.resultBlock.contextText ? (
            <div>
              <span className="meta-label">{labels.context}</span>
              <p>{project.resultBlock.contextText}</p>
            </div>
          ) : null}
          {project.resultBlock.goalText ? (
            <div>
              <span className="meta-label">{labels.goal}</span>
              <p>{project.resultBlock.goalText}</p>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="project-meta-grid">
          <div>
            <span className="meta-label">{ui.metaRole}</span>
            <p>{project.role}</p>
          </div>
          <div>
            <span className="meta-label">{ui.metaTeam}</span>
            <p>{project.team}</p>
          </div>
          <div>
            <span className="meta-label">{ui.metaTimeline}</span>
            <p>{project.timeline}</p>
          </div>
        </div>
      )}
      <div className="project-flow">
        {project.resultBlock ? (
          <section className="project-result" aria-label={project.resultBlock.title}>
            <p className="meta-label">{project.resultBlock.title}</p>
            {project.resultBlock.intro ? <p>{project.resultBlock.intro}</p> : null}
            <ul className="project-result-list">
              {project.resultBlock.items.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={project.layout === "wide-action" ? "link-with-arrow" : undefined}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span>{item.label}</span>
                  )}
                  {item.note ? ` (${item.note})` : ""}
                </li>
              ))}
            </ul>
            <p>
              <span className="meta-label">{labels.scale}</span> {project.resultBlock.scaleText}
            </p>
            <p>
              <span className="meta-label">{labels.teams}</span> {project.resultBlock.teamsText}
            </p>
            <p>
              <span className="meta-label">{labels.process}</span> {project.resultBlock.processText}
            </p>
            <p>
              <span className="meta-label">{labels.tools}</span> {project.resultBlock.toolsText}
            </p>
            <div>
              <p className="meta-label">{project.resultBlock.challengesTitle}</p>
              <ul className="project-result-list">
                {project.resultBlock.challengesItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        ) : (
          <>
            <p>
              <span className="meta-label">{ui.metaProblem}:</span> {project.problem}
            </p>
            <p>
              <span className="meta-label">{ui.metaSolution}:</span> {project.solution}
            </p>
            <p>
              <span className="meta-label">{ui.metaImpact}:</span> {project.impact}
            </p>
          </>
        )}
      </div>
    </>
  );
}
