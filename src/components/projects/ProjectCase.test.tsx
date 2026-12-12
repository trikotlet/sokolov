import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { contentByLanguage, type CaseStudy } from "../../data/portfolio";
import { projectLabels } from "../../data/projectLabels";
import ProjectCase from "./ProjectCase";

const { caseStudies, ui } = contentByLanguage.en;
function renderCase(changes: Partial<CaseStudy>) {
  const project = { ...caseStudies[0], id: "new-case", ...changes };
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(
    <ProjectCase project={project} labels={projectLabels.en} ui={ui} suspended={false} onOpen={() => {}} />,
  );
  return container;
}
describe("project case variants", () => {
  it("uses the layout from data regardless of the id", () => {
    const view = renderCase({ layout: "balanced" });
    expect(view.querySelector("#new-case [data-layout=balanced]")).not.toBeNull();
    expect(view.querySelectorAll(".story-card")).toHaveLength(4);
    expect(view.querySelectorAll(".project-role")).toHaveLength(1);
    expect(view.querySelector(".project-result")).toBeNull();
  });
  it("keeps the detailed result and metadata when STAR is omitted", () => {
    const view = renderCase({ starBlock: undefined });
    expect(view.querySelector(".story-canvas")).toBeNull();
    expect(view.querySelector(".project-result")?.textContent).toContain(caseStudies[0].resultBlock?.challengesTitle);
    expect(view.querySelector(".project-meta-stack")?.textContent).toContain(caseStudies[0].resultBlock?.roleText);
  });
  it("shows basic metadata and problem, solution and impact without either block", () => {
    const view = renderCase({
      starBlock: undefined,
      resultBlock: undefined,
      problem: "Problem A",
      solution: "Solution B",
      impact: "Impact C",
    });
    expect(view.querySelector(".project-meta-grid")?.textContent).toContain(caseStudies[0].timeline);
    expect(view.querySelector(".project-flow")?.textContent).toMatch(/Problem A.*Solution B.*Impact C/);
  });
  it("keeps the same case layouts across languages", () => {
    const layouts = (cases: CaseStudy[]) => Object.fromEntries(cases.map((item) => [item.id, item.layout]));
    expect(layouts(contentByLanguage.ru.caseStudies)).toEqual(layouts(caseStudies));
  });
});
