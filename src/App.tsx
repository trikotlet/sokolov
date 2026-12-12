import { showExperiencePage } from "./data/features.json";
import { useEffect, useRef, useState } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import HeroLeft from "./components/HeroLeft";
import CvPage from "./components/CvPage";
import ProjectsPage from "./components/ProjectsPage";
import ProjectsSection from "./components/ProjectsSection";
import { contentByLanguage, orderCases, type Language } from "./data/portfolio";
import { stripBasePath, withBasePath } from "./utils/basePath";
import { readLanguage, readTheme, savePreference, type Theme } from "./utils/preferences";

const SITE_URL = "https://sokolovroman.ru";
const PROJECTS_PATH = "/projects";
const CV_PATH = "/cv";

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "") || "/";
}

function getRoutePathname(pathname: string): string {
  return normalizePathname(stripBasePath(pathname));
}

function resolveHiddenRoute() {
  const path = getRoutePathname(window.location.pathname);
  if (!showExperiencePage && (path === CV_PATH || path === CV_PATH + "/index.html")) {
    window.history.replaceState(
      window.history.state,
      "",
      withBasePath("/") + window.location.search + window.location.hash,
    );
    return "/";
  }
  return path;
}

export default function App() {
  const [pathname, setPathname] = useState(() => getRoutePathname(window.location.pathname));
  const [language, setLanguage] = useState<Language>(readLanguage);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const initialNavigation = useRef(true);
  const brandIconRef = useRef<HTMLSpanElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPathname(resolveHiddenRoute());
    const onPopState = () => {
      initialNavigation.current = false;
      setPathname(resolveHiddenRoute());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectedPath = params.get("p");
    if (
      !redirectedPath ||
      !redirectedPath.startsWith("/") ||
      redirectedPath.startsWith("//") ||
      redirectedPath.includes("\\")
    ) {
      return;
    }

    const redirectedSearch = params.get("s") ?? "";
    const redirectedHash = params.get("h") ?? "";
    const isLegacyCombinedRedirect = redirectedPath.includes("?") || redirectedPath.includes("#");
    const targetPath = isLegacyCombinedRedirect
      ? redirectedPath
      : `${redirectedPath}${redirectedSearch}${redirectedHash}`;
    let targetUrl: URL;
    try {
      targetUrl = new URL(withBasePath(targetPath), window.location.origin);
    } catch {
      return;
    }
    if (targetUrl.origin !== window.location.origin) {
      console.warn({ event: "invalid_redirect_target", reason: "invalid_or_cross_origin_url" });
      return;
    }
    window.history.replaceState({}, "", targetUrl.href);
    setPathname(resolveHiddenRoute());
  }, []);

  useEffect(() => {
    savePreference("portfolio-language", language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    savePreference("portfolio-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());
  }, [theme]);

  const isProjectsPage = pathname === PROJECTS_PATH;
  const isCvPage = showExperiencePage && pathname === CV_PATH;
  const isHomePage = !isProjectsPage && !isCvPage;
  const content = contentByLanguage[language];
  const orderedProjectCards = orderCases(content.projectCards);
  const orderedCaseStudies = orderCases(content.caseStudies);

  useEffect(() => {
    const onProjectsPage = pathname === PROJECTS_PATH;
    const onCvPage = showExperiencePage && pathname === CV_PATH;
    const canonicalUrl = onProjectsPage
      ? `${SITE_URL}${PROJECTS_PATH}`
      : onCvPage
        ? `${SITE_URL}${CV_PATH}`
        : `${SITE_URL}/`;
    const pageUrl = canonicalUrl;
    const locale = language === "ru" ? "ru_RU" : "en_US";
    const robots = "noindex,nofollow,noarchive";

    const title = onProjectsPage
      ? language === "ru"
        ? "Roman Sokolov - Проекты"
        : "Roman Sokolov - Projects"
      : onCvPage
        ? language === "ru"
          ? "Roman Sokolov - Опыт"
          : "Roman Sokolov - Experience"
        : "Roman Sokolov - Portfolio";

    const description = onProjectsPage
      ? language === "ru"
        ? "Кейсы Романа Соколова: управление цифровыми B2B-проектами, запуск продуктов и измеримый бизнес-результат."
        : "Roman Sokolov case studies: digital B2B project management, product delivery, and measurable business impact."
      : onCvPage
        ? language === "ru"
          ? "Страница опыта Романа Соколова скоро будет опубликована."
          : "Roman Sokolov experience page will be published soon."
        : language === "ru"
          ? "Портфолио Романа Соколова. Управление цифровыми B2B-проектами в кибербезопасности, аналитике и операционных продуктах."
          : "Roman Sokolov portfolio. Project Manager delivering digital B2B products in cybersecurity, analytics, and operations.";

    document.title = title;

    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
      descriptionMeta.setAttribute("content", description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute("content", title);
    }

    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) {
      ogDescription.setAttribute("content", description);
    }

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute("content", pageUrl);
    }

    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) {
      ogLocale.setAttribute("content", locale);
    }

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) {
      twitterTitle.setAttribute("content", title);
    }

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription) {
      twitterDescription.setAttribute("content", description);
    }

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute("href", canonicalUrl);
    }

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.setAttribute("name", "robots");
      document.head.appendChild(robotsMeta);
    }

    robotsMeta.setAttribute("content", robots);
  }, [language, pathname]);

  useEffect(() => {
    if (pathname !== PROJECTS_PATH) {
      return;
    }

    const hash = window.location.hash;
    if (!hash) return;

    // Project articles are mounted synchronously with the route.
    const target = document.getElementById(hash.slice(1));
    if (!target?.matches(".project-expanded")) return;

    target.focus({ preventScroll: true });
    if (!initialNavigation.current) {
      // The stylesheet handles smooth scrolling and reduced motion.
      target.scrollIntoView({ block: "start", behavior: "auto" });
      return;
    }

    // A landing URL (including a Pages redirect) can arrive before web fonts settle.
    const align = () => target.scrollIntoView({ block: "start", behavior: "instant" });
    align();

    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ["pointerdown", "touchstart", "wheel", "keydown"]) {
      window.addEventListener(event, cancel, { passive: true, signal: controller.signal });
    }
    const settle = async () => {
      await document.fonts?.ready;
      if (!controller.signal.aborted && window.location.hash === hash && document.activeElement === target) {
        align();
      }
      cancel();
    };
    if (document.readyState === "complete") {
      void settle();
    } else {
      window.addEventListener("load", settle, { once: true, signal: controller.signal });
    }
    return cancel;
  }, [pathname]);

  useEffect(() => {
    if (!isHomePage) {
      brandIconRef.current?.style.removeProperty("--brand-fill-progress");
      return;
    }

    let frameId = 0;

    const updateProgress = () => {
      frameId = 0;

      const footer = footerRef.current;
      if (!footer) {
        brandIconRef.current?.style.removeProperty("--brand-fill-progress");
        return;
      }

      const footerTop = footer.getBoundingClientRect().top + window.scrollY;
      const fillDistance = Math.max(footerTop - window.innerHeight, 1);
      const nextProgress = Math.max(0, Math.min(1, window.scrollY / fillDistance));

      brandIconRef.current?.style.setProperty("--brand-fill-progress", nextProgress.toFixed(4));
    };

    const requestUpdate = () => {
      if (frameId !== 0) {
        return;
      }

      frameId = window.requestAnimationFrame(updateProgress);
    };

    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [isHomePage, language]);

  return (
    <>
      <div className="page">
        <Header
          profile={content.profile}
          ui={content.ui}
          language={language}
          onToggleLanguage={() => setLanguage((current) => (current === "ru" ? "en" : "ru"))}
          theme={theme}
          onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          brandIconRef={brandIconRef}
          pathname={pathname}
        />

        {isProjectsPage ? (
          <ProjectsPage
            caseStudies={orderedCaseStudies}
            ui={content.ui}
            language={language}
            profile={content.profile}
          />
        ) : isCvPage ? (
          <CvPage language={language} />
        ) : (
          <main className="layout">
            <div className="left-col" id="top">
              <HeroLeft
                profile={content.profile}
                experience={content.experience}
                outcomes={content.outcomes}
                socialLinks={content.socialLinks}
                ui={content.ui}
                language={language}
              />
            </div>

            <div className="right-col">
              <ProjectsSection projects={orderedProjectCards} ui={content.ui} language={language} />
            </div>
          </main>
        )}
      </div>

      <Footer profile={content.profile} ui={content.ui} shellRef={footerRef} />
    </>
  );
}
