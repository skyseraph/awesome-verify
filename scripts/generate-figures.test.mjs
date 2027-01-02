import test from "node:test";
import assert from "node:assert/strict";
import { paperDimensions } from "../data/taxonomy.js";
import { blogPosts } from "../site/src/data/posts.js";
import { figures, EXAMPLE, frameExtra, generateFigures, inWords, linkLines, readSnapshots, takeSnapshot } from "./generate-figures.mjs";
import { loadCatalog } from "./lib/load.mjs";

const snapshots = await readSnapshots();
const sum = (counts) => Object.values(counts).reduce((total, n) => total + n, 0);

test("the blog figures on disk are the ones the committed snapshots draw", async () => {
  // A new entry must not change a published post, so the check reads the snapshots, never the live catalog.
  assert.deepEqual(await generateFigures({ snapshots, check: true }), []);
});

test("every post with figures has its own dated snapshot, and each snapshot adds up", () => {
  const posts = [...new Set(figures.map(({ post }) => post))];
  for (const post of posts) assert.ok(snapshots[post], `no snapshot for ${post}`);
  assert.deepEqual(Object.keys(snapshots).sort(), posts.sort());
  // A post's figures are named in posts.js, so that a snapshot is never taken for a post that does not exist.
  for (const post of posts) assert.ok(blogPosts.some(({ id }) => id === post), post);
  for (const [post, snapshot] of Object.entries(snapshots)) {
    assert.match(snapshot.taken, /^\d{4}-\d{2}-\d{2}$/, post);
    assert.equal(sum(snapshot.papersByYear), snapshot.papers, post);
    // A paper can sit under several layers, so the layer counts add up to at least the number of papers.
    assert.ok(sum(snapshot.papersByLayer) >= snapshot.papers, post);
    assert.ok(sum(snapshot.projectsByLayer) >= snapshot.projects, post);
    assert.ok(snapshot.example.found <= snapshot.papers, post);
    assert.deepEqual(Object.keys(snapshot.example.facets).sort(), ["box", "contribution", "depth", "layer", "novelty", "role"]);
  }
});

test("a figure without a snapshot, or of a post that is gone, is an error rather than a guess", async () => {
  const figure = (post) => ({ name: "trial", post, draw: () => "<svg />" });
  await assert.rejects(generateFigures({ snapshots: {}, check: true, registry: [figure("no-such-post")] }), /does not list/);
  // A figure of a post of this website that has no snapshot yet.
  const [post] = blogPosts;
  if (post) await assert.rejects(generateFigures({ snapshots: {}, check: true, registry: [figure(post.id)] }), /No snapshot for the post/);
  // Drawing one post leaves the figures of the others alone.
  assert.deepEqual(await generateFigures({ snapshots, check: true, posts: blogPosts.slice(0, 1).map(({ id }) => id) }), []);
});

test("a snapshot counts the collection it is given", () => {
  const paper = (id, year, layer, contribution = "Empirical study") => ({ id, year, nickname: id, facets: { layer, contribution, depth: ["Dynamic"], role: ["Classic"] } });
  const catalog = {
    synced: { arxiv: "2026-01-02", github: "2026-01-03", citations: "2026-01-01" },
    // The fourth paper is in the layer of the filter and leaves the other dimensions of it empty.
    papers: [paper("2406.12952", 2024, ["Code care", "Benchmarks & evaluation"], "Benchmark"), paper("1.10001", 2026, ["Code care", "Feature care"], "Benchmark"), paper("2.20002", 2026, ["Verification orchestration"]), { id: "3.30003", year: 2025, nickname: "3.30003", facets: { layer: ["Code care"] } }],
    projects: [{ id: "a", facets: { layer: ["Verification orchestration", "Code care"] } }, { id: "b", facets: { layer: ["Code care"] } }],
  };
  const taken = takeSnapshot(catalog);
  assert.equal(taken.taken, "2026-01-03");
  // A paper that leaves a dimension of the filter empty is counted in the year and not in the filter.
  assert.deepEqual(taken.papersByYear, { 2024: 1, 2025: 1, 2026: 2 });
  assert.equal(taken.papersByLayer["Code care"], 3);
  assert.equal(taken.papersByLayer["Verification orchestration"], 1);
  assert.equal(taken.papersByLayer["Requirements care"], 0);
  // Every layer of the taxonomy is listed, in its order, so that a layer without entries keeps its row.
  assert.equal(Object.keys(taken.projectsByLayer).length, 8);
  assert.equal(taken.projectsByLayer["Code care"], 2);
  assert.equal(taken.projectsByLayer["Verification orchestration"], 1);
  assert.equal(taken.projectsByLayer["Runtime care"], 0);
  // The guide's filter, counted on the papers that carry all four of its labels.
  assert.equal(taken.example.found, 2);
  assert.deepEqual(taken.example.facets.layer, ["Code care", "Benchmarks & evaluation"]);
  assert.equal(taken.example.nickname, "2406.12952");
});

test("the facet figure counts the labels as the taxonomy has them and spells the filter's address", async () => {
  // The figure is worked out from the taxonomy and from the filter, not written for six labels and
  // three lines of address, so that a collection with other dimensions draws it unchanged.
  assert.deepEqual(linkLines([["layer", "Code care"], ["depth", "Dynamic"], ["contribution", "Benchmark"], ["role", "Classic"]]), ["papers/?layer=Code%20care&depth=Dynamic", "&contribution=Benchmark&role=Classic"]);
  const long = linkLines([["layer", "Requirements care"], ["depth", "Semantic"], ["box", "Black-box"], ["role", "Frontier"]]);
  assert.equal(long.join(""), "papers/?layer=Requirements%20care&depth=Semantic&box=Black-box&role=Frontier");
  // Every line fits its 40 characters, and a line after the first starts with one &, never two.
  for (const [index, line] of long.entries()) {
    assert.ok(line.length <= 40, line);
    assert.ok(index === 0 ? line.startsWith("papers/?") : /^&[^&]/.test(line), line);
  }
  // A label too long to share a line with the one before gets a line of its own, whole.
  assert.deepEqual(linkLines([["layer", "Code care"], ["contribution", "A label too long to share a line"]]), ["papers/?layer=Code%20care", `&contribution=${encodeURIComponent("A label too long to share a line")}`]);
  assert.deepEqual(linkLines([]), ["papers/?"]);
  // The frames were drawn for a certain size; more of either dimension makes them taller.
  assert.equal(frameExtra(8, 4), 0);
  assert.equal(frameExtra(6, 2), 0);
  assert.equal(frameExtra(8, 5), 19);
  assert.equal(frameExtra(9, 4), 18);
  assert.equal(frameExtra(10, 4), 67);
  assert.equal(inWords("en", 8), "eight");
  assert.equal(inWords("zh", 8), "八");
  assert.equal(inWords("en", 13), "13");
  // Against the collection as it is, while the example paper is in it: a collection of another topic
  // has its own papers, and the snapshot's example is this one, so there is nothing to compare.
  const live = await loadCatalog();
  if (live.papers.some(({ id }) => id === EXAMPLE.id)) {
    const taken = takeSnapshot(live);
    assert.equal(taken.example.id, EXAMPLE.id);
    for (const [id, value] of EXAMPLE.query) assert.ok((taken.example.facets[id] ?? []).includes(value), `${id}=${value} is not a label of ${taken.example.nickname}`);
    assert.ok(taken.example.found >= 1 && taken.example.found <= taken.papers);
  }
  // Against the committed snapshot, in both languages, the figure says what the taxonomy says.
  const figure = figures.find(({ name }) => name === "reading-the-facets");
  // After npm run fresh the list is empty; the drawing functions stay as examples.
  if (!figure) return;
  const dimensions = paperDimensions.filter(({ id }) => id !== "artifact");
  const headings = { en: `A paper carries ${inWords("en", dimensions.length)} labels`, zh: `每篇论文带有${inWords("zh", dimensions.length)}个标签` };
  for (const lang of ["en", "zh"]) {
    const svg = figure.draw(snapshots[figure.post], lang);
    assert.ok(svg.includes(`>${headings[lang]}</text>`), lang);
    for (const dimension of dimensions) assert.ok(svg.includes(`>${lang === "zh" ? dimension.labelZh : dimension.label}</text>`), `${lang}: ${dimension.id}`);
    // The address sits inside its frame, spells as many labels as the figure names on the right, and
    // the description names every one of them.
    const lines = [...svg.matchAll(/<text x="528" y="(\d+)"[^>]*font-family="ui-monospace[^>]*>([^<]*)<\/text>/g)];
    assert.ok(lines.length >= 1);
    const frame = Number(/<rect x="508" y="76" width="420" height="(\d+)"/.exec(svg)?.[1]);
    assert.ok(Number(lines.at(-1)[1]) + 12 <= 76 + frame, `${lang}: the address runs past the frame`);
    const chosen = [...svg.matchAll(/<text x="528" y="(?:126|172|218|264|310)"[^>]*>([^<]*)<\/text>/g)].map(([, line]) => line.replaceAll("&amp;", "&").split(": ").at(-1));
    assert.equal(chosen.length, lines.map(([, , line]) => line).join("").split("=").length - 1);
    const description = /<desc id="desc">([^<]*)<\/desc>/.exec(svg)[1].replaceAll("&amp;", "&");
    for (const label of chosen) assert.ok(description.includes(label), `${lang}: the description does not name ${label}`);
  }
  // A paper that leaves a dimension empty, as a conditional one outside its condition, is drawn with an empty line, not an error.
  const sparse = takeSnapshot({ synced: { arxiv: "2026-01-02" }, papers: [{ id: "2406.12952", year: 2024, nickname: "SWT-Bench", facets: { layer: ["Code care"], contribution: ["Benchmark"] } }], projects: [] });
  for (const lang of ["en", "zh"]) {
    const svg = figure.draw(sparse, lang);
    for (const dimension of dimensions) assert.ok(svg.includes(`>${lang === "zh" ? dimension.labelZh : dimension.label}</text>`), `${lang}: ${dimension.id}`);
    assert.ok(!svg.includes("undefined"), lang);
  }
});
