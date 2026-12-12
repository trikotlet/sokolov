import { useCallback, useReducer } from "react";
import type { Artifacts } from "../utils/projectArtifacts";

type GalleryState = { artifacts: Artifacts; index: number } | null;
type GalleryAction =
  | { type: "open"; artifacts: Artifacts }
  | { type: "close" }
  | { type: "select"; index: number }
  | { type: "move"; direction: 1 | -1 };

export function galleryReducer(state: GalleryState, action: GalleryAction): GalleryState {
  if (action.type === "open") return { artifacts: action.artifacts, index: 0 };
  if (action.type === "close" || !state) return null;
  const count = state.artifacts.length;
  const index = action.type === "move" ? (state.index + action.direction + count) % count : action.index;
  return state.artifacts[index] ? { ...state, index } : state;
}

export function useArtifactGallery() {
  const [selection, dispatch] = useReducer(galleryReducer, null);
  const close = useCallback(() => dispatch({ type: "close" }), []);
  return {
    selection,
    close,
    open: (artifacts: Artifacts) => dispatch({ type: "open", artifacts }),
    select: (index: number) => dispatch({ type: "select", index }),
    move: (direction: 1 | -1) => dispatch({ type: "move", direction }),
  };
}
