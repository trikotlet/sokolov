import type { CaseStudy } from "../data/portfolio";
import type { ProjectLabels } from "../data/projectLabels";

export type Artifact = {
  key: string;
  src: string;
  alt: string;
  title: string;
  description: string;
} & ({ kind: "video"; poster?: string } | { kind: "image" });

export type Artifacts = readonly [Artifact, ...Artifact[]];

export function getProjectArtifacts(project: CaseStudy, labels: ProjectLabels): Artifacts {
  const { title, id, teaserVideo, teaserPoster } = project;
  const images: Artifact[] = (project.artifactImages ?? []).map((src, i) => ({
    key: `${id}-image-${i + 1}`,
    kind: "image",
    src,
    alt: `${title} ${labels.image} ${i + 1}`,
    title,
    description: labels.image,
  }));
  if (teaserVideo) {
    return [
      {
        key: id + "-video",
        kind: "video",
        src: teaserVideo,
        poster: teaserPoster,
        alt: `${title} ${labels.teaserVideo}`,
        title,
        description: labels.teaserVideo,
      },
      ...images,
    ];
  }

  const [first, ...rest] = images;
  if (first) return [first, ...rest];
  return [{ key: id + "-fallback", kind: "image", src: project.img, alt: title, title, description: labels.image }];
}
