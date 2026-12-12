import "./ProjectMedia.css";
import type { Artifact } from "../../utils/projectArtifacts";
import type { ProjectLabels } from "../../data/projectLabels";
import ViewportVideo from "../ViewportVideo";
import ArtifactImage from "./ArtifactImage";

export default function ProjectMedia({
  artifact,
  labels,
  suspended,
  onOpen,
}: {
  artifact: Artifact;
  labels: ProjectLabels;
  suspended: boolean;
  onOpen: () => void;
}) {
  return (
    <div
      className="project-expanded-artifacts artifact-cars"
      role="group"
      aria-label={`${artifact.title} ${labels.artifacts}`}
    >
      <button
        type="button"
        className="artifact-card artifact-card-main"
        onClick={onOpen}
        aria-label={`${labels.openArtifact}: ${artifact.alt}`}
      >
        {artifact.kind === "video" ? (
          <ViewportVideo
            src={artifact.src}
            poster={artifact.poster}
            className="project-expanded-media"
            ariaLabel={artifact.alt}
            suspended={suspended}
            rootMargin="360px 0px"
          />
        ) : (
          <ArtifactImage artifact={artifact} preview />
        )}
      </button>
    </div>
  );
}
