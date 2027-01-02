import test from "node:test";
import assert from "node:assert/strict";
import { citationGraph, codeGraph, starGraph } from "../site/src/lib/catalog.js";
import { BASE, detailPath, filterPath, graphPath, postPath, routeFromPath } from "../site/src/lib/navigation.js";
import { projectDimensionsFor } from "../site/src/lib/taxonomy.js";
import { REPOSITORY } from "../site/src/lib/site.js";
import { blogPosts } from "../site/src/data/posts.js";
import { loadCatalog } from "./lib/load.mjs";

const ORIGIN = "https://example.org";
// The ids here are samples for the router, which knows no entry: any id routes the same.
const PAPER = "2310.06770";
const PROJECT = "swe-bench";
const POST = "a-post";

// The base follows the repository name (site.js), outside Vite as in a build; every path below is built from it, so a collection of another name needs no change here.
test("the base path is the repository's", () => {
  assert.equal(BASE, `/${REPOSITORY}/`);
});

test("every route resolves to the page that shows it", () => {
  assert.deepEqual(routeFromPath(BASE), { tab: "home" });
  assert.deepEqual(routeFromPath(BASE.slice(0, -1)), { tab: "home" });
  assert.deepEqual(routeFromPath(`${BASE}papers/`), { tab: "papers" });
  assert.deepEqual(routeFromPath(`${BASE}projects/`), { tab: "projects" });
  assert.deepEqual(routeFromPath(`${BASE}papers/${PAPER}/`), { tab: "papers", detail: { collection: "papers", id: PAPER } });
  assert.deepEqual(routeFromPath(`${BASE}projects/${PROJECT}/`), { tab: "projects", detail: { collection: "projects", id: PROJECT } });
  assert.deepEqual(routeFromPath(`${BASE}graph/`), { tab: "graph", graph: "citations" });
  assert.deepEqual(routeFromPath(`${BASE}graph/code/`), { tab: "graph", graph: "code" });
  assert.deepEqual(routeFromPath(`${BASE}graph/stars/`), { tab: "graph", graph: "stars" });
  assert.deepEqual(routeFromPath(`${BASE}blog/${POST}/`), { tab: "blog", postId: POST });
});

test("paths outside the site or below a detail page are not found", () => {
  for (const path of ["/", "/other/", `https://example.com${BASE}`, `${BASE}papers/${PAPER}/extra/`, `${BASE}blog/`, `${BASE}graph/other/`, `${BASE}unknown/`]) {
    assert.deepEqual(routeFromPath(path), { tab: "notFound" }, path);
  }
});

test("paths are built under the site base and keep ids intact", () => {
  assert.equal(detailPath("papers", PAPER), `${BASE}papers/${PAPER}/`);
  assert.equal(postPath(POST), `${BASE}blog/${POST}/`);
  assert.equal(filterPath("projects", "layer", "A label & another"), `${BASE}projects/?layer=A+label+%26+another`);
  assert.equal(graphPath("code"), `${BASE}graph/code/`);
  assert.equal(graphPath("stars"), `${BASE}graph/stars/`);
  assert.equal(graphPath("citations", "a b"), `${BASE}graph/?node=a%20b`);
  assert.deepEqual(routeFromPath(detailPath("projects", "swe bench")), { tab: "projects", detail: { collection: "projects", id: "swe bench" } });
});

// The pages build their links from the collection: an entry's page, a filter, a graph opened on one node, a post.
test("every link built from the collection leads back to what it names", async () => {
  const catalog = await loadCatalog();
  for (const list of [catalog.papers, catalog.projects]) {
    for (const entry of list) {
      assert.deepEqual(routeFromPath(new URL(entry.href, ORIGIN).pathname), { tab: entry.collection, detail: { collection: entry.collection, id: entry.id } }, entry.href);
    }
  }
  for (const [collection, dimensions] of [["papers", catalog.paperFilterDimensions], ["projects", projectDimensionsFor(catalog.projects)]]) {
    for (const dimension of dimensions) {
      for (const { value } of dimension.options) {
        const url = new URL(filterPath(collection, dimension.id, value), ORIGIN);
        assert.deepEqual(routeFromPath(url.pathname), { tab: collection }, `${collection}: ${dimension.id}=${value}`);
        assert.deepEqual([...url.searchParams.entries()], [[dimension.id, value]]);
      }
    }
  }
  for (const [graph, network] of [["citations", citationGraph(catalog)], ["code", codeGraph(catalog)], ["stars", starGraph(catalog)]]) {
    for (const node of network.nodes) {
      const url = new URL(graphPath(graph, node.id), ORIGIN);
      assert.deepEqual(routeFromPath(url.pathname), { tab: "graph", graph }, node.id);
      assert.equal(url.searchParams.get("node"), node.id);
    }
  }
  for (const post of blogPosts) {
    assert.deepEqual(routeFromPath(new URL(postPath(post.id), ORIGIN).pathname), { tab: "blog", postId: post.id });
  }
});
