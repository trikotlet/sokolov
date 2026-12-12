import { describe, it, expect } from "vitest";
import { galleryReducer } from "./useArtifactGallery";
import { getProjectArtifacts } from "../utils/projectArtifacts";
import { contentByLanguage } from "../data/portfolio";
import { projectLabels } from "../data/projectLabels";

const project = {
  ...contentByLanguage.en.caseStudies[0],
  id: "sample",
  title: "Example",
  img: "/fallback.png",
  teaserVideo: "/preview.mp4",
  teaserPoster: "/poster.webp",
  artifactImages: ["/one.png", "/two.png"],
};
const artifacts = getProjectArtifacts(project, projectLabels.en);
const opened = galleryReducer(null, { type: "open", artifacts });

describe("gallery materials", () => {
  it("keeps the video, poster and numbered images in display order", () => {
    expect(artifacts.map((item) => item.src)).toEqual(["/preview.mp4", "/one.png", "/two.png"]);
    expect(artifacts[0]).toMatchObject({ kind: "video", poster: "/poster.webp" });
    expect(artifacts[1].alt).toBe("Example image 1");
    expect(new Set(artifacts.map((item) => item.key)).size).toBe(3);
  });
  it("uses the first image as the cover without video", () => {
    const images = getProjectArtifacts({ ...project, teaserVideo: undefined }, projectLabels.ru);
    expect(images[0]).toMatchObject({ kind: "image", src: "/one.png", alt: "Example изображение 1" });
    expect(images).toHaveLength(2);
  });
  it("always supplies a cover even with an empty list", () => {
    const fallback = getProjectArtifacts({ ...project, teaserVideo: undefined, artifactImages: [] }, projectLabels.en);
    expect(fallback).toHaveLength(1);
    expect(fallback[0]).toMatchObject({ src: "/fallback.png", alt: "Example" });
    expect(galleryReducer({ index: 0, artifacts: fallback }, { type: "move", direction: 1 })?.index).toBe(0);
  });
});
describe("gallery controls", () => {
  it("wraps in both directions", () => {
    const last = galleryReducer(opened, { type: "move", direction: -1 });
    expect(last?.index).toBe(2);
    expect(galleryReducer(last, { type: "move", direction: 1 })).toEqual(opened);
  });
  it("selects thumbnails and ignores invalid positions", () => {
    const selected = galleryReducer(opened, { type: "select", index: 1 });
    expect(selected?.index).toBe(1);
    expect(galleryReducer(selected, { type: "select", index: 3 })).toBe(selected);
  });
  it("closes and restarts at the first item", () => {
    const closed = galleryReducer(galleryReducer(opened, { type: "select", index: 2 }), { type: "close" });
    expect(closed).toBeNull();
    expect(galleryReducer(closed, { type: "move", direction: 1 })).toBeNull();
    expect(galleryReducer(closed, { type: "open", artifacts })?.index).toBe(0);
  });
});
