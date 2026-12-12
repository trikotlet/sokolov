import "./ArtifactGallery.css";
import type { ProjectLabels } from "../../data/projectLabels";
import type { useArtifactGallery } from "../../hooks/useArtifactGallery";
import { toAssetUrl } from "../../utils/basePath";
import { getResponsiveImageSources } from "../../utils/responsiveImage";
import Button from "../ui/button";
import Dialog from "../ui/dialog";
import ArtifactImage from "./ArtifactImage";

export default function ArtifactGallery({
  gallery,
  labels,
}: {
  gallery: ReturnType<typeof useArtifactGallery>;
  labels: ProjectLabels;
}) {
  const { selection, close, move, select } = gallery;
  if (!selection) return null;
  const { artifacts, index: activeIndex } = selection;
  const currentArtifact = artifacts[activeIndex];
  return (
    <Dialog
      open
      onOpenChange={close}
      title={currentArtifact.title || labels.artifactGallery}
      description={`${currentArtifact.description} - ${labels.item} ${activeIndex + 1} ${labels.of} ${artifacts.length}`}
      closeLabel={labels.closeArtifact}
      footer={
        artifacts.length > 1 ? (
          <>
            <Button
              as="button"
              type="button"
              variant="outline"
              size="sm"
              className="artifact-dialog__nav-button"
              onClick={() => move(-1)}
            >
              {labels.previous}
            </Button>
            <Button
              as="button"
              type="button"
              variant="outline"
              size="sm"
              className="artifact-dialog__nav-button"
              onClick={() => move(1)}
            >
              {labels.next}
            </Button>
          </>
        ) : undefined
      }
    >
      <div className="artifact-dialog__content">
        <div className="artifact-dialog__media-shell">
          {currentArtifact.kind === "video" ? (
            <video
              className="artifact-dialog__media"
              src={toAssetUrl(currentArtifact.src)}
              poster={currentArtifact.poster ? toAssetUrl(currentArtifact.poster) : undefined}
              controls
              autoPlay={!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches}
              muted
              playsInline
            />
          ) : (
            <ArtifactImage artifact={currentArtifact} />
          )}
        </div>
        {artifacts.length > 1 ? (
          <div role="group" className="artifact-dialog__thumbs" aria-label={labels.artifactGallery}>
            {artifacts.map((artifact, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={artifact.key}
                  aria-pressed={isActive}
                  type="button"
                  className={`artifact-dialog__thumb${isActive ? " is-active" : ""}`}
                  onClick={() => select(index)}
                  aria-label={`${labels.openArtifact}: ${artifact.title} ${index + 1}`}
                >
                  {artifact.kind === "video" ? (
                    artifact.poster ? (
                      <img src={toAssetUrl(artifact.poster)} alt={artifact.alt} />
                    ) : (
                      <span className="artifact-dialog__thumb-fallback">{labels.video}</span>
                    )
                  ) : (
                    <img
                      src={getResponsiveImageSources(artifact.src)?.webp ?? toAssetUrl(artifact.src)}
                      alt={artifact.alt}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
