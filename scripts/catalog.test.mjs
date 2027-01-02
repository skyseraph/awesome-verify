import test from "node:test";
import assert from "node:assert/strict";
import { codeEdges, mergePapers, mergeProjects, plainAbstract, PREPRINT, publication } from "../site/src/lib/merge.js";
import { bibtex, citationGraph, citationNeighbors, codeGraph, codeNeighbors, similarEntries } from "../site/src/lib/catalog.js";
import { assemble } from "../site/src/lib/assemble.js";
import { paperDimensions, projectDimensions } from "../data/taxonomy.js";
import { BASE } from "../site/src/lib/navigation.js";

const arxiv = {
  synced: "2026-01-01",
  papers: {
    a: { title: "Paper A", abstract: "Abstract A", authors: ["Ada Lovelace"], published: "2025-01-02", updated: "2025-01-03", comment: "Accepted to ICSE 2025", journalRef: "", categories: ["cs.SE"] },
    b: { title: "Paper B", abstract: "Abstract B", authors: ["Grace Hopper", "Alan Turing"], published: "2024-06-01", updated: "2024-06-01", comment: "", journalRef: "In NeurIPS 2024", categories: ["cs.AI"] },
  },
};
const facets = { contribution: ["Benchmark"], layer: ["Benchmarks & evaluation"], artifact: [] };
const paperNotes = [
  { id: "a", added: "2026-01-01", summary: "A.", summaryZh: "甲。", facets, code: ["https://github.com/openhands/openhands"] },
  { id: "b", added: "2026-01-01", summary: "B.", summaryZh: "乙。", facets },
];
const github = {
  synced: "2026-01-01",
  repos: {
    "OpenHands/OpenHands": { description: "OpenHands", homepage: "http://example.com", license: "MIT", language: "Python", stars: 90000, forks: 1000, topics: [], created: "2024-03-01", pushed: "2026-01-01" },
    "tools/undocumented": { description: "", homepage: null, license: null, language: null, stars: 5, forks: 0, topics: [], created: "2025-05-05", pushed: "2025-06-06" },
  },
};
const projectNotes = [
  { id: "openhands", repo: "OpenHands/OpenHands", name: "OpenHands", added: "2026-01-01", summary: "S.", summaryZh: "摘要。", facets: { layer: ["Code care"], package: ["Tool or CLI"] }, paper: "a" },
  { id: "undocumented", repo: "tools/undocumented", name: "undocumented", added: "2026-01-01", summary: "S.", summaryZh: "摘要。", facets: { layer: ["Verification orchestration"], package: ["Integration"] }, tagline: "A tool", docs: null },
];
const citations = { synced: "2026-01-01", counts: { a: 10, z: 3 }, edges: [{ source: "b", target: "a" }, { source: "a", target: "z" }] };
const catalog = () => assemble({ paperNotes, projectNotes, arxiv, citations, github });

test("a venue is recorded from the note or a journal reference, never from a comment", () => {
  assert.deepEqual(publication({ venue: "ICLR 2026" }, arxiv.papers.a), { venue: "ICLR 2026", status: "accepted" });
  assert.deepEqual(publication({}, arxiv.papers.b), { venue: "NeurIPS 2024", status: "accepted" });
  // "Accepted to ICSE 2025" appears only in the comment, which often names a target venue.
  assert.deepEqual(publication({}, arxiv.papers.a), PREPRINT);
  assert.deepEqual(publication({}, { ...arxiv.papers.b, journalRef: "Transactions on Software Engineering, to appear" }), PREPRINT);
});

test("papers merge their metadata, counts, and code links", () => {
  const [a, b] = mergePapers(paperNotes, arxiv, citations);
  assert.equal(a.title, "Paper A");
  assert.equal(a.authorCount, 1);
  assert.equal(b.authorCount, 2);
  assert.equal(a.citations, 10);
  assert.equal(b.citations, 0, "a paper OpenAlex does not know starts at zero citations");
  assert.deepEqual(a.facets.artifact, ["Code"]);
  assert.deepEqual(b.facets.artifact, []);
  assert.equal(a.arxiv, "https://arxiv.org/abs/a");
});

test("projects fall back to a tagline or a name when GitHub has no description", () => {
  const [openhands, undocumented] = mergeProjects(projectNotes, github);
  assert.equal(openhands.title, "OpenHands");
  assert.equal(undocumented.title, "A tool");
  assert.equal(mergeProjects([{ ...projectNotes[1], tagline: "" }], github)[0].title, "undocumented");
  assert.throws(() => mergeProjects([{ ...projectNotes[0], repo: "gone/gone" }], github), /No GitHub metadata/);
});

test("a project links the curated docs, the HTTPS homepage, or nothing", () => {
  const [openhands, undocumented] = mergeProjects(projectNotes, github);
  assert.equal(openhands.docs, "https://example.com");
  assert.equal(undocumented.docs, null);
  const custom = mergeProjects([{ ...projectNotes[0], docs: "https://docs.example.com" }], github)[0];
  assert.equal(custom.docs, "https://docs.example.com");
});

test("code edges join papers to the projects that host their code, whatever the letter case", () => {
  const { papers, projects } = catalog();
  const edges = codeEdges(papers, projects);
  // The paper's code link and the project's own paper reference name the same pair once.
  assert.deepEqual(edges, [{ source: "a", target: "openhands", verifiedBy: "curated" }]);
  const elsewhere = codeEdges([{ id: "c", code: ["https://github.com/other/project"] }], projects);
  assert.deepEqual(elsewhere, []);
  assert.deepEqual(codeEdges([{ id: "c", code: [] }], [{ id: "p", repo: "a/b", paper: "missing" }]), []);
});

test("the assembled catalog carries page paths and only links inside the collection", () => {
  const data = catalog();
  assert.equal(data.papers[0].href, `${BASE}papers/a/`);
  assert.equal(data.projects[1].href, `${BASE}projects/undocumented/`);
  assert.equal(data.entries.length, 4);
  assert.deepEqual(data.citationEdges, [{ source: "b", target: "a" }], "a citation of a paper outside the collection is dropped");
  assert.equal(data.citationNetwork.nodes.length, 2);
  // Only the paper and the project joined by a code link take part in the code graph.
  assert.deepEqual(data.codeNetwork.nodes.map(({ id }) => id), ["a", "openhands"]);
  assert.deepEqual(data.codeNetwork.edges.map(({ source, target }) => `${source}>${target}`), ["a>openhands"]);
  assert.deepEqual(data.synced, { arxiv: "2026-01-01", github: "2026-01-01", citations: "2026-01-01" });
  assert.equal(data.paperFilterDimensions, paperDimensions);
  assert.equal(data.projectFilterDimensions, projectDimensions);
});

test("neighbors, similar entries, and BibTeX are read from the collections", () => {
  const data = catalog();
  const [a, b] = data.papers;
  assert.deepEqual(citationNeighbors(a, data).citedBy.map(({ id }) => id), ["b"]);
  assert.deepEqual(citationNeighbors(b, data).references.map(({ id }) => id), ["a"]);
  assert.deepEqual(codeNeighbors(a, data).map(({ id }) => id), ["openhands"]);
  assert.deepEqual(codeNeighbors(data.projects[0], data).map(({ id }) => id), ["a"]);
  // Both papers share every label, so each is the other's most similar entry.
  assert.equal(similarEntries(a, data.papers)[0].id, "b");
  assert.match(bibtex(a), /^@misc\{lovelace2025paper,\n  title = \{\{Paper A\}\},/);
  assert.match(bibtex(a), /eprint = \{a\}/);
});

test("each dimension lists unique options that match its help text", () => {
  for (const dimensions of [paperDimensions, projectDimensions]) {
    const ids = dimensions.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    for (const dimension of dimensions) {
      const values = dimension.options.map(({ value }) => value);
      assert.equal(new Set(values).size, values.length, dimension.id);
      assert.deepEqual(dimension.help.items.map(({ value }) => value), values, dimension.id);
    }
  }
});

test("short LaTeX formulas in abstracts read as plain text", () => {
  assert.equal(plainAbstract("consisting of $2,294$ problems across $12$ repositories and $4 \\times 4$ grids"), "consisting of 2,294 problems across 12 repositories and 4 × 4 grids");
  assert.equal(plainAbstract("$\\textbf{AppWorld Engine}$ and $\\mathrm{CMP}$"), "AppWorld Engine and CMP");
  // A dollar that is escaped as currency, and a span too long to be a formula, stay as written.
  assert.equal(plainAbstract("costs \\$5 per run"), "costs $5 per run");
  const prose = "$1 million USD total in real-world payouts. SWE-Lancer encompasses both independent engineering tasks and managerial tasks$";
  assert.equal(plainAbstract(prose), prose);
});
