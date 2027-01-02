import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { REPOSITORY, SITE_ORIGIN, withStorageKeys } from "./src/lib/site.js";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
// base must match the GitHub Pages project path: https://<owner>.github.io/<repository>/
const BASE = `/${REPOSITORY}/`;

// The layouts are split in two virtual modules so the pages load them separately: the hero
// teaser coordinates travel with the home page, the heavy graph coordinates with the graph pages.
const HERO_LAYOUTS = "virtual:hero-layouts";
const GRAPH_LAYOUTS = "virtual:graph-layouts";
const HOME_DATA = "virtual:home-data";
const HERO_LAYOUTS_ID = `\0${HERO_LAYOUTS}`;
const GRAPH_LAYOUTS_ID = `\0${GRAPH_LAYOUTS}`;
const HOME_DATA_ID = `\0${HOME_DATA}`;
// The files whose changes require a new layout: the data and the code that positions it.
const LAYOUT_INPUTS = /[/\\]data[/\\].*\.json$|[/\\]data[/\\]taxonomy\.js$|[/\\]src[/\\]lib[/\\](layout|hero|assemble|merge)\.js$/;
const round = (value) => Math.round(value * 10) / 10;
const here = (file) => import(new URL(file, import.meta.url).href);

// The graph layouts take a moment to compute, so they are computed here at build time (and again
// in dev when the data changes) instead of in every visitor's browser.
function layouts() {
  let server;
  const loadModules = async () => {
    let catalog;
    let loadCatalog;
    let buildHeroNetwork;
    let projectWeight;
    let layoutNetwork;
    let graphHeight;
    if (server) {
      // In dev, Vite's module loader picks up edits to the data and the layout code.
      const data = await server.ssrLoadModule("/src/data/index.js");
      catalog = { citationNetwork: data.citationNetwork, codeNetwork: data.codeNetwork, starNetwork: data.starNetwork, projects: data.projects, synced: data.synced };
      ({ buildHeroNetwork } = await server.ssrLoadModule("/src/lib/hero.js"));
      ({ projectWeight } = await server.ssrLoadModule("/src/lib/catalog.js"));
      ({ layoutNetwork, graphHeight } = await server.ssrLoadModule("/src/lib/layout.js"));
    } else {
      ({ loadCatalog } = await import(new URL("../scripts/lib/load.mjs", import.meta.url).href));
      catalog = await loadCatalog();
      ({ buildHeroNetwork } = await here("./src/lib/hero.js"));
      ({ projectWeight } = await here("./src/lib/catalog.js"));
      ({ layoutNetwork, graphHeight } = await here("./src/lib/layout.js"));
    }
    return { catalog, buildHeroNetwork, projectWeight, layoutNetwork, graphHeight };
  };
  return {
    name: "layouts",
    configureServer(devServer) {
      server = devServer;
    },
    resolveId: (source) => (source === HERO_LAYOUTS ? HERO_LAYOUTS_ID : source === GRAPH_LAYOUTS ? GRAPH_LAYOUTS_ID : source === HOME_DATA ? HOME_DATA_ID : undefined),
    async load(id) {
      if (id === HOME_DATA_ID) {
        // The home page needs the counts, the eight newest entries, and the blog feed — not the
        // whole collection. This module keeps the entry bundle small; the catalog loads on demand.
        let papers;
        let projects;
        let citationEdges;
        let codeCount;
        let blogFeed;
        if (server) {
          const data = await server.ssrLoadModule("/src/data/index.js");
          papers = data.papers;
          projects = data.projects;
          citationEdges = data.citationEdges;
          codeCount = data.codeEdges.length;
          blogFeed = data.blogFeed;
        } else {
          const { loadCatalog } = await import(new URL("../scripts/lib/load.mjs", import.meta.url).href);
          const catalog = await loadCatalog();
          papers = catalog.papers;
          projects = catalog.projects;
          citationEdges = catalog.citationEdges;
          codeCount = catalog.codeEdges.length;
          blogFeed = JSON.parse(await readFile(new URL("../data/blog.json", import.meta.url), "utf8"));
        }
        const newest = (list) => [...list].sort((a, b) => b.added.localeCompare(a.added) || b.published.localeCompare(a.published) || b.id.localeCompare(a.id));
        const entry = ({ id, collection, kind, nickname, title, titleZh, summary, summaryZh, added, published, href }) => ({ id, collection, kind, nickname, title, titleZh, summary, summaryZh, added, published, href });
        return [
          `export const counts = ${JSON.stringify({ papers: papers.length, projects: projects.length, citations: citationEdges.length, code: codeCount })};`,
          `export const recent = ${JSON.stringify([...newest(papers).slice(0, 4).map(entry), ...newest(projects).slice(0, 4).map(entry)])};`,
          `export const blogFeed = ${JSON.stringify(blogFeed)};`,
          // The hero's paper view springs and pulses along the citation edges; they travel with the
          // home data so the catalog bundle stays out of the first load.
          `export const heroEdges = ${JSON.stringify(citationEdges)};`,
        ].join("\n");
      }
      if (id !== HERO_LAYOUTS_ID && id !== GRAPH_LAYOUTS_ID) return undefined;
      const { catalog, buildHeroNetwork, projectWeight, layoutNetwork, graphHeight } = await loadModules();
      if (id === HERO_LAYOUTS_ID) {
        const hero = buildHeroNetwork(catalog.citationNetwork.nodes, catalog.citationNetwork.edges);
        // The projects carry no links; their circles are sized by stars on the same log scale as the
        // paper–project graph, so the hero's project view is the star landscape of the collection.
        // `growth` — stars a day since the repository was created, anchored at the last sync, for the
        // projects of the past year — lets a fast riser take a hub slot ahead of an all-time star.
        const anchor = Date.parse(`${catalog.synced.github}T00:00:00Z`);
        const projectHero = buildHeroNetwork(catalog.projects.map((project) => {
          const days = Math.max((anchor - Date.parse(`${project.created}T00:00:00Z`)) / 86400000, 30);
          return { id: project.id, nickname: project.nickname, weight: projectWeight(project), growth: days <= 365 ? project.stars / days : 0 };
        }), []);
        const heroNodes = hero.nodes.map(({ id, nickname, x, y, radius }) => ({ id, nickname, x: round(x), y: round(y), radius: round(radius) }));
        const projectHeroNodes = projectHero.nodes.map(({ id, nickname, x, y, radius }) => ({ id, nickname, x: round(x), y: round(y), radius: round(radius) }));
        return [
          `export const heroNodes = ${JSON.stringify(heroNodes)};`,
          `export const heroHubs = ${JSON.stringify(hero.hubIds)};`,
          `export const projectHeroNodes = ${JSON.stringify(projectHeroNodes)};`,
          `export const projectHeroHubs = ${JSON.stringify(projectHero.hubIds)};`,
        ].join("\n");
      }
      const compact = (network) => {
        const placed = layoutNetwork(network.nodes, network.edges);
        const nodes = Object.fromEntries([...placed].map(([key, node]) => [key, { x: round(node.x), y: round(node.y), radius: round(node.radius) }]));
        return { height: graphHeight(network.nodes.length), nodes };
      };
      return [
        `export const citationLayout = ${JSON.stringify(compact(catalog.citationNetwork))};`,
        `export const codeLayout = ${JSON.stringify(compact(catalog.codeNetwork))};`,
        `export const starsLayout = ${JSON.stringify(compact(catalog.starNetwork))};`,
      ].join("\n");
    },
    handleHotUpdate({ file, modules, server: devServer }) {
      if (!LAYOUT_INPUTS.test(file)) return undefined;
      const invalidated = [HERO_LAYOUTS_ID, GRAPH_LAYOUTS_ID, HOME_DATA_ID]
        .map((layoutId) => devServer.moduleGraph.getModuleById(layoutId))
        .filter(Boolean);
      if (!invalidated.length) return undefined;
      for (const layoutsModule of invalidated) devServer.moduleGraph.invalidateModule(layoutsModule);
      return [...modules, ...invalidated];
    },
  };
}

// GitHub Pages only serves files that exist, so after the build every page gets its own copy of
// index.html with that page's title and preview tags (see src/lib/staticPages.js), plus a 404.html.
function staticPages() {
  let outDir;
  return {
    name: "static-pages",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      // After a failed build there is no page to copy; the build has already reported why.
      const index = path.join(outDir, "index.html");
      if (!(await access(index).then(() => true, () => false))) return;
      const [{ loadCatalog }, pages, posts, copy] = await Promise.all([
        import(new URL("../scripts/lib/load.mjs", import.meta.url).href),
        here("./src/lib/staticPages.js"),
        here("./src/data/posts.js"),
        here("./src/i18n.js"),
      ]);
      const catalog = await loadCatalog();
      const template = await readFile(path.join(outDir, "index.html"), "utf8");
      const all = pages.staticPages({ entries: catalog.entries, copy: copy.appCopy.en, posts: posts.blogPosts });
      for (const page of all) {
        const file = path.join(outDir, page.path.slice(BASE.length), "index.html");
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, pages.pageHtml(template, page));
      }
      await writeFile(path.join(outDir, "404.html"), pages.notFoundHtml(template, copy.appCopy.en.notFound));
      // For the crawlers: every page the build just wrote, and a robots.txt that points at it.
      await writeFile(path.join(outDir, "sitemap.xml"), pages.sitemapXml(all, SITE_ORIGIN));
      await writeFile(path.join(outDir, "robots.txt"), pages.robotsTxt(SITE_ORIGIN));
    },
  };
}

// index.html cannot import, so the keys the theme and the language are remembered under are a
// placeholder there, filled in with the repository name (see src/lib/site.js).
function storageKeys() {
  return {
    name: "storage-keys",
    transformIndexHtml: (html) => withStorageKeys(html),
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), layouts(), staticPages(), storageKeys()],
  server: {
    // The curated data lives one level above the site, so dev must serve it too.
    fs: { allow: [path.resolve(ROOT, "..")] },
  },
});
