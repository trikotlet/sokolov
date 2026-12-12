import "./ProjectStory.css";
import type { CaseStudy } from "../../data/portfolio";
import type { ProjectLabels } from "../../data/projectLabels";

export default function ProjectStory({
  project,
  story,
  labels,
}: {
  project: CaseStudy;
  story: NonNullable<CaseStudy["starBlock"]>;
  labels: ProjectLabels;
}) {
  const actions = story.actionItems?.length ? story.actionItems : null;
  const notes = story.actionNotes?.length
    ? story.actionNotes
    : [project.resultBlock?.processText, project.resultBlock?.toolsText].filter(Boolean);
  return (
    <section className="story-canvas" aria-label={`${project.title} — ${labels.starTitle}`}>
      <article className="story-card story-card--situation">
        <p className="story-head">
          <span className="meta-label">{labels.situation}</span>
        </p>
        <p>{story.situation}</p>
      </article>
      <article className="story-card story-card--task">
        <p className="story-head">
          <span className="meta-label">{labels.task}</span>
        </p>
        {story.taskIntro ? <p>{story.taskIntro}</p> : null}
        {story.taskItems?.length ? (
          <ul className="project-result-list project-bullet-list">
            {story.taskItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>{story.task}</p>
        )}
      </article>
      <article className="story-card story-card--action">
        <p className="story-head">
          <span className="meta-label">{labels.action}</span>
        </p>
        {story.actionIntro ? <p>{story.actionIntro}</p> : null}
        <ul className={actions ? "project-result-list project-bullet-list" : "project-result-list"}>
          {(actions ?? story.actions).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {notes.map((item) => (
          <p key={item} className="story-note">
            {item}
          </p>
        ))}
      </article>
      <article className="story-card story-card--result">
        <p className="story-head">
          <span className="meta-label">{labels.result}</span>
        </p>
        <p>{story.result}</p>
        {story.resultItems?.length ? (
          <ul
            className={`project-result-list project-result-links${story.resultNotes?.length ? " project-bullet-list" : ""}`}
          >
            {story.resultItems.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noreferrer noopener">
                  {item.label}
                </a>
                {item.note ? ` (${item.note})` : ""}
              </li>
            ))}
          </ul>
        ) : null}
        {story.resultNotes?.map((item) => (
          <p key={item} className="story-note">
            {item}
          </p>
        ))}
      </article>
    </section>
  );
}
