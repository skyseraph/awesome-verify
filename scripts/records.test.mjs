import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeRecords } from "./merge-records.mjs";
import { checkRecords, openCollection, problemsOf, takenOf } from "./records.mjs";
import { REQUIRED_DIMENSIONS } from "./validate.mjs";
import { makeRuleCollection } from "./lib/testing.mjs";
import { ORGANIZING } from "../site/src/lib/taxonomy.js";

const SUMMARY = "The work does a thing and reports how well it does it.";
const SUMMARY_ZH = "这项工作做了一件事，并报告了它做得如何。";
const draft = (extra = {}) => ({ id: "2402.00002", added: "2026-02-02", summary: SUMMARY, summaryZh: SUMMARY_ZH, facets: { [ORGANIZING]: ["Design"] }, ...extra });

test("the rules come from the collection: its required dimensions, its summary limit, its conditional dimensions", async () => {
  const { dir, cleanup } = await makeRuleCollection();
  try {
    const collection = await openCollection(dir);
    assert.deepEqual(collection.required, { paper: [ORGANIZING], project: [ORGANIZING] });
    assert.equal(collection.summaryLimit, 500);
    assert.equal(typeof collection.facetProblems, "function");
    // Each draft is checked against the entries the collection has, with none of the drafts before it.
    const check = (record, kind = "paper", options) => problemsOf(record, kind, collection, takenOf(collection), options);
    // A draft that carries none of the sample's dimensions is fine here, where the collection's own dimension is what is required.
    assert.deepEqual(check(draft()), []);
    assert.deepEqual(check(draft({ facets: {} })), [`no ${ORGANIZING}`]);
    assert.deepEqual(check(draft({ summary: "x".repeat(600) })), ["summary has 600 characters; the limit is 500"]);
    // A conditional dimension may be filled only under its condition; the collection's function knows that.
    assert.deepEqual(check(draft({ facets: { [ORGANIZING]: ["Code"], upstream: ["Yes"] } })), [`upstream is filled although ${ORGANIZING} has none of Design`]);
    assert.deepEqual(check(draft({ facets: { [ORGANIZING]: ["Design"], upstream: ["Yes"] } })), []);
    // What was written outside the record's keys is reported, since a merge would drop it.
    assert.deepEqual(check(draft({ evidence: "Public benchmark" })), ['unknown key "evidence": it would be dropped when the record is merged (a facet belongs inside "facets")']);
    // --require naming a dimension the taxonomy lacks is an error only when --require was given.
    assert.deepEqual(check(draft(), "paper", {}), []);
    assert.deepEqual(check(draft(), "paper", { require: ["depth"] }), ['the taxonomy has no dimension "depth" that is required']);
    // The entries the collection has are taken, by id and by repository.
    assert.deepEqual(check(draft({ id: "2401.00001" })), ["2401.00001 is already in the collection or in another draft"]);
    assert.deepEqual(check(draft({ id: "other", repo: "Someone/Taken", name: "x" }), "project"), ["Someone/Taken is already in the collection or in another draft"]);
    // Two drafts in one run cannot take the same id.
    const taken = takenOf(collection);
    problemsOf(draft(), "paper", collection, taken);
    assert.deepEqual(problemsOf(draft(), "paper", collection, taken), ["2402.00002 is already in the collection or in another draft"]);
  } finally {
    await cleanup();
  }
});

test("a collection whose validator exports no required dimensions holds a draft to none, with a note", async () => {
  const { dir, cleanup } = await makeRuleCollection({ validator: "export const facetProblems = () => [];\n" });
  try {
    const notes = [];
    mock.method(console, "error", (line) => notes.push(line));
    try {
      const collection = await openCollection(dir);
      assert.deepEqual(collection.required, { paper: [], project: [] });
      assert.deepEqual(problemsOf(draft({ facets: { anything: ["goes"] } }), "paper", collection, takenOf(collection)), []);
      assert.equal(notes.length, 1);
      assert.match(notes[0], /exports no REQUIRED_DIMENSIONS: no dimension is treated as required/);
    } finally {
      mock.restoreAll();
    }
  } finally {
    await cleanup();
  }
});

test("this very collection's rules are read from its validator, as another collection's are", async () => {
  const collection = await openCollection(fileURLToPath(new URL("../", import.meta.url)));
  assert.deepEqual(collection.required, REQUIRED_DIMENSIONS);
  assert.equal(collection.summaryLimit, 900);
});

test("the check prints what keeps each draft from being merged and counts it", async () => {
  const { dir, cleanup } = await makeRuleCollection();
  try {
    const drafts = join(dir, "drafts.json");
    await writeFile(drafts, JSON.stringify([draft(), draft({ id: "2403.00003", facets: {} }), draft({ id: "new", repo: "someone/new", name: "New" })]));
    const lines = [];
    mock.method(console, "log", (line) => lines.push(line));
    try {
      const { counts, problems } = await checkRecords({ collection: await openCollection(dir), files: [drafts] });
      assert.deepEqual(counts, { paper: 2, project: 1 });
      assert.equal(problems, 1);
      assert.ok(lines.some((line) => line.endsWith(`✗ no ${ORGANIZING}`)));
      assert.ok(lines.at(-1).trim().startsWith("1 project, 2 papers, 1 problem"), lines.at(-1));
    } finally {
      mock.restoreAll();
    }
  } finally {
    await cleanup();
  }
});

// The export API answered from here: one entry for the paper asked for.
const ENTRY = (id) => `<feed><entry><id>http://arxiv.org/abs/${id}v1</id><title>A paper</title><summary>The abstract.</summary><author><name>An Author</name></author><published>2026-02-01T00:00:00Z</published><updated>2026-02-01T00:00:00Z</updated></entry></feed>`;

test("a merge writes nothing while a draft fails, and the records with their metadata when it is told to", async () => {
  const { dir, cleanup } = await makeRuleCollection();
  try {
    const before = await readFile(join(dir, "data/papers.json"), "utf8");
    const collection = await openCollection(dir);
    const bad = join(dir, "bad.json");
    await writeFile(bad, JSON.stringify([draft({ facets: {} })]));
    await assert.rejects(mergeRecords({ collection, drafts: [bad], report: () => {}, log: () => {} }), new RegExp(`1 problem keeps the records from being merged:\\n  - 2402\\.00002: no ${ORGANIZING}\\nFix the drafts, or list them with check_records\\.mjs\\.`));
    assert.equal(await readFile(join(dir, "data/papers.json"), "utf8"), before);

    const good = join(dir, "good.json");
    await writeFile(good, JSON.stringify([draft()]));
    const asked = [];
    mock.method(globalThis, "fetch", async (url) => { asked.push(String(url)); return new Response(ENTRY("2402.00002")); });
    try {
      // A plan, not a write.
      const plan = await mergeRecords({ collection, drafts: [good], report: () => {}, log: () => {} });
      assert.equal(plan.papers, 1);
      assert.equal(plan.written, false);
      assert.equal(await readFile(join(dir, "data/papers.json"), "utf8"), before);
      assert.deepEqual(asked, ["https://export.arxiv.org/api/query?id_list=2402.00002&max_results=1"]);
      // The merge: the record, and the metadata arXiv gave for it.
      const lines = [];
      const merged = await mergeRecords({ collection, drafts: [good], write: true, report: (line) => lines.push(line), log: () => {} });
      assert.equal(merged.written, true);
      assert.deepEqual(merged.files, ["data/papers.json", "data/meta/arxiv.json"]);
      assert.deepEqual(JSON.parse(await readFile(join(dir, "data/papers.json"), "utf8")).map(({ id }) => id), ["2402.00002", "2401.00001"]);
      const arxiv = JSON.parse(await readFile(join(dir, "data/meta/arxiv.json"), "utf8"));
      assert.equal(arxiv.papers["2402.00002"].title, "A paper");
      // The key order of a record written by hand, with nickname left out when empty.
      assert.deepEqual(Object.keys(JSON.parse(await readFile(join(dir, "data/papers.json"), "utf8"))[0]), ["id", "added", "summary", "summaryZh", "facets"]);
      assert.ok(lines[0].startsWith("0 projects, 1 paper:"));
      assert.ok(lines.some((line) => /2402\.00002\s+after \(the start\), before 2401\.00001\s+\(first posted 2026-02-01\)/.test(line)), lines.join("\n"));
    } finally {
      mock.restoreAll();
    }
  } finally {
    await cleanup();
  }
});

test("a project without metadata, or an archived one, is not merged, and nothing is written for the others either", async () => {
  const { dir, cleanup } = await makeRuleCollection();
  try {
    const collection = await openCollection(dir);
    const drafts = join(dir, "projects.json");
    await writeFile(drafts, JSON.stringify([
      draft({ id: "new", repo: "someone/new", name: "New" }),
      draft({ id: "old", repo: "someone/old", name: "Old" }),
    ]));
    const meta = { stars: 10, description: "d", forks: 1, language: null, license: "MIT", topics: [], created: "2026-01-01", pushed: "2026-02-01", homepage: null, archived: false, release: null };
    await assert.rejects(mergeRecords({ collection, drafts: [drafts], write: true, report: () => {}, log: () => {}, projectMeta: (record) => (record.id === "old" ? { error: "someone/old is archived" } : { meta }) }), /1 project not merged:\n  - old: someone\/old is archived/);
    assert.deepEqual(JSON.parse(await readFile(join(dir, "data/projects.json"), "utf8")).map(({ id }) => id), ["taken"]);
    // Without any source of metadata, the resolver says so, as the --meta files would.
    await assert.rejects(mergeRecords({ collection, drafts: [drafts], report: () => {} }), /no fetched metadata for someone\/new; run fetch_repos\.mjs and pass its meta\.json with --meta/);
  } finally {
    await cleanup();
  }
});
