import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { copyFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { importMain } from "./import-records.mjs";
import { renderPages } from "./generate-readme.mjs";
import { makeRuleCollection, run, SCAFFOLD } from "./lib/testing.mjs";
import { today } from "./lib/cli.mjs";
import { ORGANIZING } from "../site/src/lib/taxonomy.js";

// GitHub is answered from here: a token in the environment keeps the GitHub CLI from being asked.
process.env.GITHUB_TOKEN = "test-token";

const SUMMARY = "The work does a thing and reports how well it does it.";
const SUMMARY_ZH = "这项工作做了一件事，并报告了它做得如何。";
const paper = (id, extra = {}) => ({ id, added: "2026-12-26", summary: SUMMARY, summaryZh: SUMMARY_ZH, facets: { [ORGANIZING]: ["Design"] }, ...extra });
const project = (id, repo, extra = {}) => ({ id, repo, name: `${id} (${repo})`, added: "2026-12-26", summary: SUMMARY, summaryZh: SUMMARY_ZH, facets: { [ORGANIZING]: ["Design"] }, ...extra });

// A handoff as the exporter writes it: two batches, the manifest, and what was skipped. Against
// the rule collection, 2401.00001 and someone/taken are in the collection already; 2402.00002 and
// someone/new are new and fine; 2403.00003 lacks its label; 2404.00004 is not on arXiv;
// someone/gone is not on GitHub; someone/archived is archived.
const PAPERS = [
  paper("2401.00001", { venue: "ICSE 2026", summary: "The summary the handoff would put here.", summaryZh: "交接包想放在这里的摘要。", facets: { [ORGANIZING]: ["Code"] } }),
  paper("2402.00002", { nickname: "Newcomer", venue: "ICSE 2026", code: ["https://github.com/someone/new"] }),
  paper("2403.00003", { facets: {} }),
  paper("2404.00004"),
];
const PROJECTS = [
  project("taken", "someone/taken", { name: "taken", summary: "Taken.", summaryZh: "已被占用。", facets: { [ORGANIZING]: ["Code"] } }),
  project("new", "someone/new", { paper: "2402.00002", docs: "https://example.com/new" }),
  project("gone", "someone/gone"),
  project("archived", "someone/archived"),
];
const MANIFEST = {
  schema: "tech-insight-handoff/1",
  generated: "2026-12-28",
  source: { domain: "awesome-widgets", version_dir: "v1.0-2026-12-26", author: "octo" },
  counts: { papers: PAPERS.length, projects: PROJECTS.length, skipped: 1 },
  records: {
    papers: [{ id: "2401.00001", source_id: "P-001" }, { id: "2402.00002", source_id: "P-002", citations: 12, citations_source: "2026-12-27" }, { id: "2403.00003", source_id: "P-003" }, { id: "2404.00004", source_id: "P-004", citations: 3 }],
    projects: PROJECTS.map(({ id, repo }, index) => ({ id, source_id: `O-00${index + 1}`, repo })),
  },
};

async function handoff({ manifest = MANIFEST, papers = PAPERS, projects = PROJECTS } = {}) {
  const dir = await mkdtemp(join(tmpdir(), "awesome-handoff-"));
  const write = (name, value) => writeFile(join(dir, name), `${JSON.stringify(value, null, 1)}\n`);
  await write("papers-batch-01.json", papers.slice(0, 2));
  await write("papers-batch-02.json", papers.slice(2));
  await write("projects-batch-01.json", projects);
  if (manifest) await write("handoff.json", manifest);
  await write("skipped.json", [{ source_id: "P-900", kind: "paper", title: "Not on arXiv", url: "https://example.org/p", reason_code: "not-arxiv", reason: "不是 arXiv 论文" }]);
  return { dir, cleanup: () => rm(dir, { recursive: true, force: true }) };
}

// The rule collection, with the repository's README for the generated sections to be written into.
async function collection() {
  const made = await makeRuleCollection();
  await copyFile(join(SCAFFOLD, "README.md"), join(made.dir, "README.md"));
  return made;
}

// arXiv and GitHub answered from here.
function answerFrom({ githubItem = {} } = {}) {
  const asked = [];
  mock.method(globalThis, "fetch", async (url) => {
    asked.push(String(url));
    if (String(url).startsWith("https://export.arxiv.org/api/query")) {
      const ids = [...String(url).matchAll(/(\d{4}\.\d{5})/g)].map(([, id]) => id).filter((id) => id !== "2404.00004");
      return new Response(`<feed>${ids.map((id) => `<entry><id>http://arxiv.org/abs/${id}v1</id><title>Paper ${id}</title><summary>Abstract.</summary><author><name>An Author</name></author><published>2026-02-01T00:00:00Z</published><updated>2026-02-01T00:00:00Z</updated></entry>`).join("")}</feed>`);
    }
    const repo = /api\.github\.com\/repos\/([^/]+\/[^/?]+)/.exec(String(url))?.[1];
    if (repo === "someone/gone") return new Response("not found", { status: 404 });
    if (String(url).endsWith("/releases/latest")) return new Response("not found", { status: 404 });
    if (repo) return new Response(JSON.stringify({ description: `The ${repo} project`, stargazers_count: 42, forks_count: 1, language: "Python", license: { spdx_id: "MIT" }, topics: ["testing"], created_at: "2025-01-01T00:00:00Z", pushed_at: "2026-01-01T00:00:00Z", homepage: null, archived: repo === "someone/archived" }));
    return new Response("no", { status: 404 });
  });
  return asked;
}

// The files as they are, a missing one as null.
const snapshot = async (dir, names) => Object.fromEntries(await Promise.all(names.map(async (name) => [name, await readFile(join(dir, name), "utf8").catch(() => null)])));
const DATA = ["data/papers.json", "data/projects.json", "data/meta/arxiv.json", "data/meta/github.json", "data/meta/citations.json"];
const json = async (dir, name) => JSON.parse(await readFile(join(dir, name), "utf8"));

test("without --write the handoff is reported and nothing is written", async () => {
  const { dir, cleanup } = await handoff();
  const { dir: root, cleanup: cleanupRoot } = await collection();
  const lines = [];
  mock.method(console, "log", (line) => lines.push(line));
  try {
    const before = await snapshot(root, DATA);
    await importMain([dir, "--root", root]);
    const out = lines.join("\n");
    assert.match(out, /tech-insight-handoff\/1, generated 2026-12-28, from "awesome-widgets" by octo/);
    assert.match(out, /4 papers, 4 projects, 1 skipped upstream/);
    assert.match(out, /New: 3 papers, 3 projects; 5 can be merged/);
    assert.match(out, /Differ: 1 paper, 0 projects/);
    assert.match(out, /2401\.00001\n\s+summary: "A paper already in\." → "The summary the handoff would put here\."  \(kept\)\n\s+summaryZh: "[^"]+" → "[^"]+"  \(kept\)\n\s+venue: undefined → "ICSE 2026"  \(kept\)/);
    assert.match(out, /Same: 0 papers, 1 project/);
    assert.match(out, /Only in the collection: 0 papers, 0 projects \(left as they are\)/);
    assert.match(out, /Not imported: 1\n\s+2403\.00003: no \w+/);
    assert.match(out, /Nothing is written without --write/);
    // No request was made either.
    assert.deepEqual(await snapshot(root, DATA), before);
  } finally {
    mock.restoreAll();
    await cleanup();
    await cleanupRoot();
  }
});

test("with --write the new records are merged with today's date and the repository's name, their metadata fetched, the citations seeded, and the lists regenerated", async () => {
  const { dir, cleanup } = await handoff();
  const { dir: root, cleanup: cleanupRoot } = await collection();
  const lines = [];
  mock.method(console, "log", (line) => lines.push(line));
  const asked = answerFrom();
  try {
    await importMain([dir, "--root", root, "--write"]);
    const out = lines.join("\n");
    const papers = await json(root, "data/papers.json");
    const added = papers.find(({ id }) => id === "2402.00002");
    assert.equal(added.added, today(), "the handoff's date is not taken");
    assert.equal(added.nickname, "Newcomer");
    assert.equal(added.venue, "ICSE 2026");
    // The existing record is left alone without --update, the one without a label is not merged.
    assert.equal("venue" in papers.find(({ id }) => id === "2401.00001"), false);
    assert.deepEqual(papers.map(({ id }) => id).sort(), ["2401.00001", "2402.00002"]);
    const projects = await json(root, "data/projects.json");
    const fresh = projects.find(({ id }) => id === "new");
    assert.equal(fresh.name, "new", "a project's name is its repository's");
    assert.equal(fresh.added, today());
    assert.equal(fresh.paper, "2402.00002");
    assert.deepEqual(projects.map(({ id }) => id), ["new", "taken"].sort((a, b) => (a === "new" ? -1 : 1)));
    // The metadata arXiv and GitHub gave, in the shape the sync keeps; nothing for what was not merged.
    const arxiv = await json(root, "data/meta/arxiv.json");
    assert.equal(arxiv.papers["2402.00002"].title, "Paper 2402.00002");
    assert.equal(arxiv.papers["2404.00004"], undefined);
    const github = await json(root, "data/meta/github.json");
    // Repository metadata follows the order of the project list, most stars first.
    assert.deepEqual(Object.keys(github.repos), ["someone/new", "someone/taken"]);
    assert.equal(github.repos["someone/new"].stars, 42);
    assert.equal(github.repos["someone/new"].release, null);
    // The citations the handoff brought along are the first count, marked as the handoff's.
    const citations = await json(root, "data/meta/citations.json");
    assert.deepEqual(citations.counts, { "2402.00002": 12 });
    assert.deepEqual(citations.handoff, { source: "tech-insight-handoff/1 generated 2026-12-28", counts: { "2402.00002": 12 } });
    // Papers first, then projects: the project's paper was in the collection when it was checked.
    assert.ok(asked.findIndex((url) => url.includes("export.arxiv.org")) < asked.findIndex((url) => url.includes("api.github.com/repos/someone/new")));
    // The README and the complete lists as the generator writes them for the collection now.
    assert.match(await readFile(join(root, "README.md"), "utf8"), /\*\*2 research papers · 2 open-source projects\*\*/);
    const pages = renderPages(await readFile(join(root, "README.md"), "utf8"), await loadCatalogFrom(root));
    for (const [name, content] of Object.entries(pages)) assert.equal(await readFile(join(root, name), "utf8"), content, name);
    // What was left out, with why.
    assert.match(out, /Seeded the citation count of 1 paper from the handoff/);
    assert.match(out, /Not imported:\n\s+2404\.00004: arXiv has no record of it\n\s+gone: GitHub did not answer for someone\/gone: 404[^\n]*\n\s+archived: someone\/archived is archived/);
  } finally {
    mock.restoreAll();
    await cleanup();
    await cleanupRoot();
  }
});

// The catalog of the rule collection: load.mjs reads this repository's data, so the import's own
// way of assembling a collection's catalog is used here too.
async function loadCatalogFrom(root) {
  const { assemble } = await import("../site/src/lib/assemble.js");
  const [paperNotes, projectNotes, arxiv, citations, github] = await Promise.all(["data/papers.json", "data/projects.json", "data/meta/arxiv.json", "data/meta/citations.json", "data/meta/github.json"].map((name) => json(root, name)));
  return assemble({ paperNotes, projectNotes, arxiv, citations, github });
}

test("--update brings the differing records to the handoff's text, field by field, and never the summaries unless named", async () => {
  const { dir, cleanup } = await handoff();
  const { dir: root, cleanup: cleanupRoot } = await collection();
  const lines = [];
  mock.method(console, "log", (line) => lines.push(line));
  answerFrom();
  try {
    await importMain([dir, "--root", root, "--write", "--update", "venue,facets"]);
    const existing = (await json(root, "data/papers.json")).find(({ id }) => id === "2401.00001");
    assert.equal(existing.venue, "ICSE 2026");
    // The summary is the collection's own: --update did not name it.
    assert.equal(existing.summary, "A paper already in.");
    assert.match(lines.join("\n"), /Updated with --update: 1 paper, 0 projects\n\s+2401\.00001  venue: undefined → "ICSE 2026"/);
    // Named, the summary changes too, and the Chinese one only when it is named as well.
    lines.length = 0;
    await importMain([dir, "--root", root, "--write", "--update", "summary"]);
    const again = (await json(root, "data/papers.json")).find(({ id }) => id === "2401.00001");
    assert.equal(again.summary, "The summary the handoff would put here.");
    assert.equal(again.summaryZh, "已在合集里的一篇论文。");
    // The key order of a record written by hand survives the update.
    assert.deepEqual(Object.keys(again), ["id", "added", "summary", "summaryZh", "facets", "venue"]);
  } finally {
    mock.restoreAll();
    await cleanup();
    await cleanupRoot();
  }
});

test("a handoff of the first format, with no handoff.json, is compared whole and brings no citations", async () => {
  const { dir, cleanup } = await handoff({ manifest: null });
  const { dir: root, cleanup: cleanupRoot } = await collection();
  const lines = [];
  mock.method(console, "log", (line) => lines.push(line));
  answerFrom();
  try {
    await importMain([dir, "--root", root, "--write"]);
    assert.match(lines.join("\n"), /this handoff has no handoff\.json: every record is compared with the collection/);
    assert.ok((await json(root, "data/papers.json")).some(({ id }) => id === "2402.00002"));
    const citations = await readFile(join(root, "data/meta/citations.json"), "utf8").then(JSON.parse, () => ({ counts: {} }));
    assert.equal(citations.counts["2402.00002"], undefined);
  } finally {
    mock.restoreAll();
    await cleanup();
    await cleanupRoot();
  }
});

test("a handoff with a delta is compared on the records the delta names; the others are not compared", async () => {
  const { dir, cleanup } = await handoff({ manifest: { ...MANIFEST, delta: { since: "2026-12-27", added: { papers: ["2402.00002"], projects: [{ id: "new" }] }, removed: { papers: [], projects: [] }, changed: { papers: [], projects: [] } } } });
  const { dir: root, cleanup: cleanupRoot } = await collection();
  const lines = [];
  mock.method(console, "log", (line) => lines.push(line));
  try {
    await importMain([dir, "--root", root]);
    const out = lines.join("\n");
    assert.match(out, /the handoff is a delta: 2 added and 0 changed/);
    assert.match(out, /New: 1 paper, 1 project\n\s+2402\.00002\n\s+new\n/);
    assert.match(out, /Differ: 0 papers, 0 projects/);
    assert.match(out, /Not compared \(outside the delta\): 6/);
    assert.doesNotMatch(out, /Only in the collection/);
  } finally {
    mock.restoreAll();
    await cleanup();
    await cleanupRoot();
  }
});

test("a package whose manifest does not match its files is refused, and so is a field --update cannot take", async () => {
  const { dir, cleanup } = await handoff({ manifest: { ...MANIFEST, counts: { ...MANIFEST.counts, papers: 99 } } });
  const { dir: root, cleanup: cleanupRoot } = await collection();
  try {
    const broken = await run(process.execPath, ["scripts/import-records.mjs", dir, "--root", root], { cwd: SCAFFOLD });
    assert.equal(broken.code, 1);
    assert.match(broken.stderr, /Error: handoff\.json counts 99 papers, the package holds 4: export the handoff again/);
    const field = await run(process.execPath, ["scripts/import-records.mjs", dir, "--root", root, "--update", "added,id"], { cwd: SCAFFOLD });
    assert.equal(field.code, 1);
    assert.match(field.stderr, /Error: --update takes fields among summary, summaryZh, facets, venue, nickname, code, paper, docs: not added, id/);
  } finally {
    await cleanup();
    await cleanupRoot();
  }
});

test("a package with no batch file is an error that names what is missing", async () => {
  const empty = await mkdtemp(join(tmpdir(), "awesome-empty-"));
  try {
    const { code, stderr } = await run(process.execPath, ["scripts/import-records.mjs", empty, "--root", SCAFFOLD], { cwd: SCAFFOLD });
    assert.equal(code, 1);
    assert.match(stderr, /Error: no papers-batch-\*\.json or projects-batch-\*\.json under/);
  } finally {
    await rm(empty, { recursive: true, force: true });
  }
});
