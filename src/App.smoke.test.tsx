import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const DEFAULT_HEAD = `
  <meta name="description" content="" />
  <meta property="og:title" content="" />
  <meta property="og:description" content="" />
  <meta property="og:url" content="" />
  <meta property="og:locale" content="" />
  <meta name="twitter:title" content="" />
  <meta name="twitter:description" content="" />
  <link rel="canonical" href="https://sokolovroman.ru/" />
`;

let root: Root | null = null;
let mountNode: HTMLDivElement | null = null;

function setupDom(pathname: string) {
  document.head.innerHTML = DEFAULT_HEAD;
  document.body.innerHTML = '<div id="root"></div>';
  document.cookie = "portfolio-language=; Path=/; Max-Age=0";
  document.cookie = "portfolio-theme=; Path=/; Max-Age=0";
  window.history.replaceState({}, "", pathname);

  mountNode = document.getElementById("root") as HTMLDivElement;
  root = createRoot(mountNode);
}

async function renderApp() {
  if (!root) {
    throw new Error("Root is not initialized");
  }

  await act(async () => {
    root?.render(<App />);
    await Promise.resolve();
  });
}

afterEach(() => {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }
  root = null;
  mountNode = null;
});

if (!HTMLMediaElement.prototype.play) {
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    configurable: true,
    value: () => Promise.resolve(),
  });
} else {
  HTMLMediaElement.prototype.play = () => Promise.resolve();
}

HTMLMediaElement.prototype.pause = () => undefined;

Element.prototype.scrollIntoView = () => undefined;

describe("App smoke", () => {
  it("renders root route and updates base metadata", async () => {
    setupDom("/");
    await renderApp();

    const canonical = document.querySelector('link[rel="canonical"]');
    const robots = document.querySelector('meta[name="robots"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');

    expect(document.title).toBe("Roman Sokolov - Portfolio");
    expect(canonical?.getAttribute("href")).toBe("https://sokolovroman.ru/");
    expect(ogUrl?.getAttribute("content")).toBe("https://sokolovroman.ru/");
    expect(robots?.getAttribute("content")).toBe("noindex,nofollow,noarchive");
  });

  it("renders /projects route and updates projects metadata", async () => {
    setupDom("/projects");
    await renderApp();

    const canonical = document.querySelector('link[rel="canonical"]');
    const robots = document.querySelector('meta[name="robots"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');

    expect(document.title).toBe("Roman Sokolov - Проекты");
    expect(canonical?.getAttribute("href")).toBe("https://sokolovroman.ru/projects");
    expect(ogUrl?.getAttribute("content")).toBe("https://sokolovroman.ru/projects");
    expect(robots?.getAttribute("content")).toBe("noindex,nofollow,noarchive");
  });

  it.each(["/cv", "/cv/", "/cv/index.html", "/?p=%2Fcv"])(
    "shows home instead of the hidden experience page at %s",
    async (path) => {
      setupDom(path);
      await renderApp();
      expect(window.location.pathname).toBe("/");
      expect(document.title).toBe("Roman Sokolov - Portfolio");
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://sokolovroman.ru/");
      expect(document.querySelector(".cv-title")).toBeNull();
      expect(document.querySelector(".experience")).not.toBeNull();
    },
  );

  it("restores the route from the GitHub Pages ?p= redirect", async () => {
    setupDom("/?p=%2Fprojects");
    await renderApp();

    expect(window.location.pathname).toBe("/projects");
    expect(window.location.search).toBe("");
    expect(document.title).toBe("Roman Sokolov - Проекты");
  });

  it("restores the route with search and hash from separate redirect params", async () => {
    setupDom("/?p=%2Fprojects&s=%3Futm%3Dtest&h=%23evraz-oms");
    await renderApp();

    expect(window.location.pathname).toBe("/projects");
    expect(window.location.search).toBe("?utm=test");
    expect(window.location.hash).toBe("#evraz-oms");
    expect(document.title).toBe("Roman Sokolov - Проекты");
  });

  it.each([false, true])(
    "aligns a deep link after font loading unless the visitor scrolled (scroll=%s)",
    async (scrolled) => {
      setupDom("/projects#exeed");
      const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
      const previous = Object.getOwnPropertyDescriptor(document, "fonts");
      let finish!: () => void;
      const ready = new Promise<void>((resolve) => {
        finish = resolve;
      });
      Object.defineProperty(document, "fonts", { configurable: true, value: { status: "loading", ready } });
      try {
        await renderApp();
        expect(document.activeElement?.id).toBe("exeed");
        expect(scroll).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
        if (scrolled) window.dispatchEvent(new Event("wheel"));
        finish();
        await ready;
        expect(scroll).toHaveBeenCalledTimes(scrolled ? 1 : 2);
      } finally {
        scroll.mockRestore();
        if (previous) Object.defineProperty(document, "fonts", previous);
        else Reflect.deleteProperty(document, "fonts");
      }
    },
  );

  it("supports the legacy combined ?p= redirect format", async () => {
    setupDom("/?p=%2Fprojects%3Futm%3Dlegacy%23anchor");
    await renderApp();

    expect(window.location.pathname).toBe("/projects");
    expect(window.location.search).toBe("?utm=legacy");
    expect(window.location.hash).toBe("#anchor");
  });

  it("ignores protocol-relative redirect targets", async () => {
    setupDom("/?p=%2F%2Fevil.com");
    await renderApp();

    expect(window.location.pathname).toBe("/");
    expect(window.location.search).toBe("?p=%2F%2Fevil.com");
  });
});
