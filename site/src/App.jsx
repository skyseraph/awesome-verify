import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import BrandMark from "./components/BrandMark.jsx";
import { GitHubIcon, MoonIcon, SunIcon } from "./components/Icons.jsx";
import HomePage from "./components/HomePage.jsx";
import { appCopy, getInitialLanguage } from "./i18n.js";
import { NAV_TABS, PATHS, routeFromPath } from "./lib/navigation.js";
import { LOCATION_CHANGE, inPageLink, navigate } from "./lib/router.js";
import { REPO_URL, AUTHOR_NAME, AUTHOR_URL, SITE_NAME, STORAGE_PREFIX, brandParts } from "./lib/site.js";

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute("data-theme"));
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}-theme`, theme);
    } catch {}
  }, [theme]);
  return [theme, () => setTheme((current) => (current === "dark" ? "light" : "dark"))];
}

function useLanguage() {
  const [lang, setLang] = useState(getInitialLanguage);
  useEffect(() => {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hans" : "en");
    try {
      localStorage.setItem(`${STORAGE_PREFIX}-lang`, lang);
    } catch {}
  }, [lang]);
  return [lang, setLang];
}


const readLocation = () => ({ pathname: window.location.pathname, search: window.location.search, hash: window.location.hash });

// The catalog, the graphs, and the posts load on demand; the home page and the shell paint at once.
const CatalogView = lazy(() => import("./components/CatalogView.jsx"));
const GraphView = lazy(() => import("./components/GraphView.jsx"));
const BlogPostView = lazy(() => import("./components/BlogPost.jsx"));

function NotFound({ copy }) {
  return (
    <div className="container page-body not-found">
      <h1>{copy.notFound}</h1>
      <p>{copy.notFoundHint}</p>
      <a className="detail-action" href={PATHS.home}>{copy.tabs.home}</a>
    </div>
  );
}

export default function App() {
  const [location, setLocation] = useState(readLocation);
  const route = routeFromPath(location.pathname);
  const { tab, detail } = route;
  const onDetail = Boolean(detail);
  const [theme, toggleTheme] = useTheme();
  const [lang, setLang] = useLanguage();
  const copy = appCopy[lang];
  const previousPath = useRef(location.pathname);
  // Where each list page was scrolled to, so returning from a detail page lands in the same place.
  const listScroll = useRef({});
  const onList = useRef(!detail);
  onList.current = !detail;

  // Detail pages and posts name themselves; the other pages take their title from the tab.
  const tabTitle = { ...copy.tabs, graph: copy.graphs[route.graph ?? "citations"], notFound: copy.notFound }[tab];
  useEffect(() => {
    if (tab !== "blog" && !onDetail) document.title = tab === "home" ? copy.pageTitle : `${tabTitle} — ${SITE_NAME}`;
    document.querySelector('meta[name="description"]').setAttribute("content", copy.pageDescription);
  }, [copy, onDetail, tab, tabTitle]);

  useEffect(() => {
    const sync = () => setLocation(readLocation());
    const rememberScroll = () => {
      if (onList.current) listScroll.current[routeFromPath(window.location.pathname).tab] = window.scrollY;
    };
    const followLink = (event) => {
      const url = inPageLink(event);
      if (!url) return;
      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener(LOCATION_CHANGE, sync);
    window.addEventListener("scroll", rememberScroll, { passive: true });
    document.addEventListener("click", followLink);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener(LOCATION_CHANGE, sync);
      window.removeEventListener("scroll", rememberScroll);
      document.removeEventListener("click", followLink);
    };
  }, []);

  // A hash that names a home section scrolls to it. Detail pages and lists opened with a filter
  // start at the top, leaving a detail page returns its list to where it was, and other page
  // changes start at the top. This runs before the browser paints, so the new page never shows
  // for a frame at the old scroll position.
  useLayoutEffect(() => {
    const before = routeFromPath(previousPath.current);
    const samePage = previousPath.current === location.pathname;
    previousPath.current = location.pathname;
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    else if (samePage) return;
    else if (detail || location.search) window.scrollTo(0, 0);
    else if (before.detail && before.tab === tab) window.scrollTo(0, listScroll.current[tab] ?? 0);
    else if (before.tab !== tab) window.scrollTo(0, 0);
  }, [location]);

  // The app restores scroll itself, so the browser's own restoration does not move the page twice.
  window.history.scrollRestoration = "manual";

  const [brandFirst, brandRest] = brandParts();
  const brand = (
    <a className="brand" href={PATHS.home}>
      <BrandMark />
      <span>{brandFirst}{brandRest && <> <b>{brandRest}</b></>}</span>
    </a>
  );

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          {brand}
          <nav className="site-nav" aria-label={copy.navigation}>
            {NAV_TABS.map((target) => (
              <a href={PATHS[target]} aria-current={tab === target ? "page" : undefined} key={target}>
                {copy.tabs[target]}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <div className="lang-segment" role="group" aria-label={copy.language}>
              {["en", "zh"].map((option) => (
                <button
                  type="button"
                  className={`lang-choice${lang === option ? " is-active" : ""}`}
                  aria-label={option === "en" ? copy.english : copy.chinese}
                  aria-pressed={lang === option}
                  onClick={() => setLang(option)}
                  key={option}
                >
                  {option === "en" ? "EN" : "中文"}
                </button>
              ))}
            </div>
            <button className="icon-btn" onClick={toggleTheme} aria-label={copy.themeToggle}>
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <a className="icon-btn icon-btn--github" href={REPO_URL} target="_blank" rel="noreferrer">
              <GitHubIcon />
              <span className="icon-btn-label">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        <Suspense fallback={<div className="container page-body" />}>
          {tab === "home" ? (
            <HomePage lang={lang} />
          ) : tab === "blog" ? (
            <BlogPostView lang={lang} postId={route.postId} />
          ) : tab === "graph" ? (
            <GraphView lang={lang} graph={route.graph} focusId={new URLSearchParams(location.search).get("node")} />
          ) : tab === "notFound" ? (
            <NotFound copy={copy} />
          ) : (
            <CatalogView tab={tab} lang={lang} search={location.search} detail={detail} />
          )}
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              {brand}
              <p>{copy.footerTagline}</p>
              <a className="footer-author" href={AUTHOR_URL} target="_blank" rel="noreferrer">{copy.byline(AUTHOR_NAME)}</a>
            </div>
            <div>
              <h2>{copy.footerExplore}</h2>
              <ul>
                {NAV_TABS.filter((target) => target !== "home").map((target) => (
                  <li key={target}>
                    <a href={PATHS[target]}>{copy.tabs[target]}</a>
                  </li>
                ))}
                <li><a href={PATHS.code}>{copy.graphs.code}</a></li>
                <li><a href={PATHS.stars}>{copy.graphs.stars}</a></li>
              </ul>
            </div>
            <div>
              <h2>{copy.footerProject}</h2>
              <ul>
                {copy.footerLinks.map(([label, path]) => (
                  <li key={label}><a href={`${REPO_URL}${path}`} target="_blank" rel="noreferrer">{label}</a></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
