import type { Artifact } from "../../utils/projectArtifacts";
import { getResponsiveImageSources } from "../../utils/responsiveImage";
import { toAssetUrl } from "../../utils/basePath";

export default function ArtifactImage({ artifact, preview = false }: { artifact: Artifact; preview?: boolean }) {
  const sources = getResponsiveImageSources(artifact.src);
  const image = (
    <img
      src={sources?.fallback ?? toAssetUrl(artifact.src)}
      alt={artifact.alt}
      className={preview ? undefined : "artifact-dialog__media"}
      loading={preview ? "lazy" : undefined}
    />
  );
  if (!sources) return image;
  return (
    <picture>
      <source srcSet={sources.avif} type="image/avif" />
      <source srcSet={sources.webp} type="image/webp" />
      {image}
    </picture>
  );
}
