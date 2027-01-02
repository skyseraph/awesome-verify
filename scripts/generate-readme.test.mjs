import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { LIST_LIMIT, anchor, escape, leftoverParts, renderCatalog, renderCounts, renderLists, renderPages, renderReadme, replaceSection } from "./generate-readme.mjs";
import { loadCatalog } from "./lib/load.mjs";
import { ORGANIZING, organizingOf } from "../site/src/lib/taxonomy.js";

const catalog = await loadCatalog();
const markdown = await readFile(new URL("../README.md", import.meta.url), "utf8");

test("the counts line reports the size of both collections", () => {
  assert.equal(renderCounts(catalog), `**${catalog.papers.length} research papers · ${catalog.projects.length} open-source projects**`);
});

test("every paper and project appears once under each of its layers", () => {
  const text = renderCatalog(catalog);
  for (const paper of catalog.papers) {
    assert.equal(text.split(`](${paper.arxiv})`).length - 1, paper.facets.layer.length, paper.title);
  }
  for (const project of catalog.projects) {
    assert.equal(text.split(`](${project.url})`).length - 1, project.facets.layer.length, project.nickname);
  }
  // Grouped by the organizing dimension, the one each entry's label names below.
  for (const { value } of organizingOf(catalog.paperFilterDimensions).options) {
    assert.ok(text.includes(`### ${value}\n`), value);
  }
  for (const { value } of organizingOf(catalog.projectFilterDimensions).options) {
    assert.ok(text.includes(`### ${value}\n`), value);
  }
});

test("generated sections preserve all hand-written content and are idempotent", () => {
  const generated = renderReadme(markdown, catalog);
  const strip = (text) => text.replace(/(<!-- BEGIN GENERATED (\w+) -->)[\s\S]*?(<!-- END GENERATED \2 -->)/g, "$1$3");
  assert.equal(strip(generated), strip(markdown));
  assert.equal(renderReadme(generated, catalog), generated);
});

test("every jump link of the map points at a heading of the catalog", () => {
  const text = renderCatalog(catalog);
  // The anchors GitHub gives the headings of the catalog, a repeated one numbered as GitHub numbers it (-1, -2).
  const seen = new Map();
  const headings = new Set(text.split("\n").filter((line) => line.startsWith("### ")).map((line) => {
    const base = anchor(line.slice(4));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count ? `${base}-${count}` : base;
  }));
  // The map is whatever the README writes between its last heading of the second level and the
  // generated catalog. Its name and its number of links are the collection's, so neither is assumed.
  const before = markdown.slice(0, markdown.indexOf("<!-- BEGIN GENERATED CATALOG"));
  const map = before.slice(before.lastIndexOf("\n## ") + 1);
  const targets = [...map.matchAll(/\]\(#([^)]+)\)/g)].map(([, id]) => id);
  assert.ok(targets.length > 0, "the map links into the catalog");
  for (const target of targets) assert.ok(headings.has(target), `no heading for #${target}`);
  // A paper title or a GitHub description never breaks the table it sits in.
  for (const line of text.split("\n")) {
    if (/^\| \[/.test(line)) assert.equal(line.split("|").length - 1, 4, line.slice(0, 80));
  }
});

test("all generated data rows have the expected number of table cells", () => {
  let columns;
  for (const line of renderCatalog(catalog).split("\n")) {
    if (!line.startsWith("|")) { columns = undefined; continue; }
    const count = line.split("|").length;
    if (columns === undefined) columns = count;
    assert.equal(count, columns, line.slice(0, 120));
  }
});

test("a row no file can hold, a record without the organizing label, and a taxonomy without it are errors one can read", () => {
  const paper = (n, summary) => ({ id: `2401.0${String(n).padStart(4, "0")}`, year: 2026, published: "2026-01-01", title: `Paper ${n}`, nickname: "", venue: "arXiv preprint", arxiv: "https://arxiv.org/abs/2401.00001", summary });
  // A single row over the limit would be a part GitHub does not render; it is refused, not written.
  assert.throws(() => renderLists({ papers: [paper(1, "x".repeat(600 * 1024))], projects: [], paperFilterDimensions: [] }), /A row of PAPERS\.md is \d+ bytes, too much for a file under the 491520 bytes GitHub renders: shorten its title or summary/);
  // The two lists are grouped by the organizing dimension: a record without it would drop out of the README while the complete list still has it.
  assert.throws(() => renderCatalog({ papers: [{ ...paper(2, "S."), facets: { task: ["Issue resolution"] } }], projects: [], paperFilterDimensions: catalog.paperFilterDimensions, projectFilterDimensions: catalog.projectFilterDimensions }), new RegExp(`The paper 2401\\.00002 has no "${ORGANIZING}" label, which the README groups every entry by; run npm run validate`));
  assert.throws(() => renderCatalog({ ...catalog, paperFilterDimensions: [] }), new RegExp(`The taxonomy has no "${ORGANIZING}" dimension, which the README groups both lists by`));
});

test("anchors follow GitHub's heading rules", () => {
  assert.equal(anchor("Requirements care"), "requirements-care");
  assert.equal(anchor("Benchmarks & evaluation"), "benchmarks--evaluation");
  assert.equal(anchor("Open-source projects"), "open-source-projects");
  assert.equal(anchor("What's new?"), "whats-new");
});

test("missing, repeated, or reversed markers fail instead of overwriting prose", () => {
  const start = "<!-- BEGIN GENERATED COUNTS -->";
  const end = "<!-- END GENERATED COUNTS -->";
  for (const text of ["", start, `${start}${start}${end}`, `${start}${end}${end}`, `${end}${start}`]) {
    assert.throws(() => replaceSection(text, "COUNTS", "new"));
  }
  assert.equal(replaceSection(`${start} old ${end}`, "COUNTS", "new"), `${start}\n\nnew\n\n${end}`);
});

test("the complete lists show every entry once, with its summary, in one file, in one per year, or in parts of a year", () => {
  const lists = renderLists(catalog);
  // A list split by year is an index plus its parts; the index's rows start with a year, not a link.
  const whole = (name) => Object.keys(lists).filter((file) => file === `${name}.md` || file.startsWith(`${name}-`)).sort().map((file) => lists[file]).join("\n");
  const rows = (text) => text.split("\n").filter((line) => line.startsWith("| [") || line.startsWith("| **"));
  const papers = whole("PAPERS");
  const projects = whole("PROJECTS");
  assert.equal(rows(papers).length, catalog.papers.length);
  assert.equal(rows(projects).length, catalog.projects.length);
  for (const paper of catalog.papers) {
    assert.equal(papers.split(`](${paper.arxiv})`).length - 1, 1, paper.title);
    assert.ok(papers.includes(`| ${escape(paper.summary)} |`), paper.title);
  }
  for (const project of catalog.projects) {
    assert.equal(projects.split(`](${project.url})`).length - 1, 1, project.nickname);
    assert.ok(projects.includes(`| ${escape(project.summary)} |`), project.nickname);
  }
  // No file of a list is too large for GitHub to render, and a split list is in one file per year,
  // newest first (a year that is still too long in parts of its own), with every part named in the index.
  for (const [file, text] of Object.entries(lists)) assert.ok(Buffer.byteLength(text, "utf8") < 512 * 1024, `${file} is too large for GitHub to render`);
  const parts = (name) => Object.keys(lists).filter((file) => file.startsWith(`${name}-`)).sort();
  for (const name of ["PAPERS", "PROJECTS"]) {
    for (const file of parts(name)) assert.ok(lists[`${name}.md`].includes(`[${file}](${file})`), `${name}.md does not name ${file}`);
    // The index lists the years newest first, one row per part.
    const listed = [...lists[`${name}.md`].matchAll(/^\| (20\d\d),?/gm)].map(([, year]) => year);
    assert.ok(listed.length >= parts(name).length && listed.every((year, index) => index === 0 || listed[index - 1] >= year), `${name}.md does not list its years newest first`);
  }
  // Newest papers and most-starred projects lead their lists.
  if (!catalog.papers.length || !catalog.projects.length) return;
  const first = (text) => text.match(/^\| (?:\*\*[^*]+\*\* · )?\[.+?\]\(([^)]+)\)/m)?.[1];
  const newestPaper = [...catalog.papers].sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title))[0];
  const topProject = [...catalog.projects].sort((a, b) => b.stars - a.stars || a.nickname.localeCompare(b.nickname))[0];
  // The newest year may be in parts; its first part leads.
  assert.equal(first(lists[`PAPERS-${newestPaper.year}.md`] ?? lists[`PAPERS-${newestPaper.year}-1.md`] ?? lists["PAPERS.md"]), newestPaper.arxiv);
  assert.equal(first(lists[`PROJECTS-${topProject.created.slice(0, 4)}.md`] ?? lists[`PROJECTS-${topProject.created.slice(0, 4)}-1.md`] ?? lists["PROJECTS.md"]), topProject.url);
});

test("a list that would outgrow what GitHub renders is split in one file per year; a smaller one stays whole", () => {
  const paper = (n, year, summary = "A summary. ".repeat(60)) => ({ id: `2401.0${String(n).padStart(4, "0")}`, year, published: `${year}-01-01`, title: `Paper ${n}`, nickname: "", venue: "arXiv preprint", arxiv: `https://arxiv.org/abs/2401.0${String(n).padStart(4, "0")}`, summary });
  const names = (lists) => Object.keys(lists).sort();
  const rowsOf = (text) => text.split("\n").filter((line) => line.startsWith("| [")).length;
  const dimensions = catalog.paperFilterDimensions;
  const small = renderLists({ papers: [paper(1, 2026), paper(2, 2025)], projects: [], paperFilterDimensions: dimensions });
  assert.deepEqual(names(small), ["PAPERS.md", "PROJECTS.md"]);
  assert.ok(Buffer.byteLength(small["PAPERS.md"]) < LIST_LIMIT);
  const big = renderLists({ papers: Array.from({ length: 900 }, (_, n) => paper(n, 2026 - (n % 3))), projects: [], paperFilterDimensions: dimensions });
  assert.deepEqual(names(big), ["PAPERS-2024.md", "PAPERS-2025.md", "PAPERS-2026.md", "PAPERS.md", "PROJECTS.md"]);
  assert.ok(Object.values(big).every((text) => Buffer.byteLength(text) < 512 * 1024));
  assert.equal(["2024", "2025", "2026"].reduce((total, year) => total + rowsOf(big[`PAPERS-${year}.md`]), 0), 900);
  assert.match(big["PAPERS.md"], /\| 2026 \| 300 \| \[PAPERS-2026\.md\]/);
  assert.match(big["PAPERS-2026.md"], /^# All papers: 2026$/m);
  assert.match(big["PAPERS-2026.md"], /^The 300 papers of 2026, in the order of/m);
  // A year with a single entry.
  const one = renderLists({ papers: [...Array.from({ length: 900 }, (_, n) => paper(n, 2026)), paper(900, 2019)], projects: [], paperFilterDimensions: dimensions });
  assert.match(one["PAPERS-2019.md"], /^The 1 paper of 2019, in the order of/m);
  // The limit is on bytes: the same rows with Chinese summaries are far fewer characters, yet over.
  const wide = renderLists({ papers: Array.from({ length: 900 }, (_, n) => paper(n, 2026, "字".repeat(200))), projects: [], paperFilterDimensions: dimensions });
  assert.ok(wide["PAPERS.md"].length < LIST_LIMIT);
  assert.ok(names(wide).includes("PAPERS-2026-1.md"), "900 summaries of one year, in Chinese, are over the limit in bytes and the year is cut into parts");
});

test("a year that is still too long is cut, in the order of the list, into parts that the index names one by one", () => {
  const paper = (n, year) => ({ id: `2401.0${String(n).padStart(4, "0")}`, year, published: `${year}-06-01`, title: `Paper ${n}`, nickname: "", venue: "arXiv preprint", arxiv: `https://arxiv.org/abs/2401.0${String(n).padStart(4, "0")}`, summary: "A summary. ".repeat(60) });
  const papers = Array.from({ length: 1300 }, (_, n) => paper(n, 2026));
  // The order of the list: newest first, then by title.
  const order = [...papers].sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title, "en")).map(({ id }) => id);
  const lists = renderLists({ papers, projects: [], paperFilterDimensions: catalog.paperFilterDimensions });
  const parts = Object.keys(lists).filter((file) => /^PAPERS-2026-\d+\.md$/.test(file)).sort();
  assert.equal(parts.length, 2);
  assert.ok(Object.values(lists).every((text) => Buffer.byteLength(text, "utf8") < 512 * 1024));
  const rowsOf = (text) => text.split("\n").filter((line) => line.startsWith("| [")).map((line) => /arxiv\.org\/abs\/(\d{4}\.\d{4,5})/.exec(line)[1]);
  // The parts follow the list without gaps or repeats: part 1 holds the newest, part 2 the rest.
  assert.deepEqual([...rowsOf(lists[parts[0]]), ...rowsOf(lists[parts[1]])], order);
  assert.match(lists["PAPERS.md"], /\| 2026, part 1 of 2 \| \d+ \| \[PAPERS-2026-1\.md\]/);
  assert.match(lists["PAPERS.md"], /\| 2026, part 2 of 2 \| \d+ \| \[PAPERS-2026-2\.md\]/);
  assert.match(lists["PAPERS.md"], /a year that is still too long into parts of its own/);
  assert.match(lists[parts[0]], /^# All papers: 2026 \(part 1 of 2\)$/m);
  assert.match(lists[parts[0]], /^Part 1 of 2 of the 1300 papers of 2026, in the order of.*this part holds \d+ papers\./m);
  assert.equal("PAPERS-2026.md" in lists, false);
});


test("the part of a year that has no entry any more is told apart from what the lists are written to", async () => {
  const pages = { "README.md": "", "PAPERS.md": "", "PAPERS-2026.md": "", "PROJECTS.md": "" };
  // Only the parts of a split list count: not the list itself, not a file that merely looks like one.
  assert.deepEqual(leftoverParts(["README.md", "PAPERS.md", "PAPERS-2026.md", "PAPERS-2025.md", "PROJECTS.md", "PROJECTS-2019.md", "PAPERS-notes.md", "PAPERS-2026.md.bak", "data", "site"], pages), ["PAPERS-2025.md", "PROJECTS-2019.md"]);
  // Nothing of the kind is left in this repository.
  assert.deepEqual(leftoverParts(await readdir(new URL("../", import.meta.url)), renderPages(await readFile(new URL("../README.md", import.meta.url), "utf8"), catalog)), []);
});

test("README.md, PAPERS.md, and PROJECTS.md on disk are what the generator writes", async () => {
  const pages = renderPages(await readFile(new URL("../README.md", import.meta.url), "utf8"), catalog);
  for (const [name, content] of Object.entries(pages)) {
    assert.equal(await readFile(new URL(`../${name}`, import.meta.url), "utf8"), content, `${name} is stale`);
  }
});
