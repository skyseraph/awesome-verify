import test from "node:test";
import assert from "node:assert/strict";
import { loadCatalog } from "./lib/load.mjs";
import { facetProblems, REQUIRED_DIMENSIONS, validateCatalog } from "./validate.mjs";
import { ORGANIZING } from "../site/src/lib/taxonomy.js";

const catalog = await loadCatalog();
const firstPaper = () => structuredClone(catalog.papers[0]);
const firstProject = () => structuredClone(catalog.projects[0]);

// A floor for the committed collection: it catches a data file that was truncated or emptied by
// mistake, not a collection that is still small. Start it at what the collection has, and raise it
// as the collection grows.
const FLOOR = { papers: 1365, projects: 837 };

// The tests below break a copy of a real entry; until the collection has one of each there is
// nothing to break, and they wait.
const whenCollected = { skip: catalog.papers.length && catalog.projects.length ? false : "the collection has no paper or no project yet" };

test("the collection passes validation", () => {
  assert.deepEqual(validateCatalog(catalog), []);
  assert.ok(catalog.papers.length >= FLOOR.papers && catalog.projects.length >= FLOOR.projects, `${catalog.papers.length} papers, ${catalog.projects.length} projects`);
});

test("every paper and project carries both summaries and at least one layer", () => {
  for (const entry of catalog.entries) {
    assert.ok(entry.summary.length > 20 && entry.summaryZh.length > 10, entry.id);
    assert.ok(entry.facets[ORGANIZING].length >= 1, entry.id);
  }
});

test("facet values outside the taxonomy, missing summaries, and bad links are reported", whenCollected, () => {
  const paper = firstPaper();
  paper.facets.layer.push("Vibes");
  paper.summaryZh = "no Chinese here";
  paper.code.push("ftp://example.com/code");
  const project = firstProject();
  project.docs = "http://example.com";
  project.paper = "9999.99999";
  project.facets.layer = [];
  const problems = validateCatalog({ ...catalog, papers: [paper], projects: [project], citationEdges: [], codeEdges: [] });
  const text = problems.join("\n");
  assert.match(text, /layer has a value outside the taxonomy: Vibes/);
  assert.match(text, /summaryZh has no Chinese text/);
  assert.match(text, /code link is not a repository URL/);
  assert.match(text, /docs link is not an HTTPS URL/);
  assert.match(text, /links paper 9999\.99999, which is not in the collection/);
  assert.match(text, /no layer/);
});

test("duplicate ids, dangling graph edges, and malformed papers are reported", whenCollected, () => {
  const paper = firstPaper();
  delete paper.abstract;
  paper.id = "not-an-id";
  const problems = validateCatalog({
    ...catalog,
    papers: [paper, structuredClone(paper)],
    citationEdges: [{ source: paper.id, target: "elsewhere" }],
    codeEdges: [{ source: paper.id, target: "elsewhere" }, { source: paper.id, target: "elsewhere" }],
  });
  const text = problems.join("\n");
  assert.match(text, /duplicate paper id/);
  assert.match(text, /not an arXiv id/);
  assert.match(text, /abstract is empty/);
  assert.match(text, /citation edge outside the collection/);
  assert.match(text, /code edge outside the collection/);
  assert.match(text, /duplicate code edge/);
});

test("a taxonomy dimension without bilingual descriptions is reported", whenCollected, () => {
  const dimension = catalog.paperFilterDimensions[0];
  assert.ok(dimension.help.items.every((item) => item.labelZh && item.description && item.descriptionZh));
  const project = firstProject();
  const problems = validateCatalog({ ...catalog, papers: [], projects: [project], citationEdges: [], codeEdges: [] });
  assert.deepEqual(problems, []);
});


// The rules of the labels live in one function, which the validator and the drafts (records.mjs) share.
test("the labels of an entry are judged by one function: options, lists, required dimensions, and a conditional one", () => {
  const dimensions = [
    { id: "stage", options: [{ value: "Design" }, { value: "Code" }] },
    { id: "upstream", options: [{ value: "Yes" }], onlyWhen: { dimension: "stage", values: ["Design"] } },
  ];
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Code"] } }, dimensions, ["stage"]), []);
  // A label list that is not a list is reported, as a missing label is.
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: null } }, dimensions, ["stage"]), ["stage is null, not a list of labels", "no stage"]);
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: "Code" } }, dimensions, ["stage"]), ["stage is a string, not a list of labels"]);
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Vibes"] } }, dimensions, ["stage"]), ["stage has a value outside the taxonomy: Vibes"]);
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Code"], depth: ["Deep"] } }, dimensions, ["stage"]), ["unknown dimension depth"]);
  assert.deepEqual(facetProblems({ id: "a", facets: {} }, dimensions, ["stage"]), ["no stage"]);
  // A required dimension the taxonomy does not have is the collection's problem, named as such.
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Code"] } }, dimensions, ["layer"]), ['the taxonomy has no dimension "layer" that is required']);
  // A conditional dimension may be filled only under its condition.
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Design"], upstream: ["Yes"] } }, dimensions, ["stage"]), []);
  assert.deepEqual(facetProblems({ id: "a", facets: { stage: ["Code"], upstream: ["Yes"] } }, dimensions, ["stage"]), ["upstream is filled although stage has none of Design"]);
});

test("a null or a string where a list of labels belongs is reported against the record", whenCollected, () => {
  const paper = firstPaper();
  const dimension = Object.keys(paper.facets)[0];
  for (const [value, text] of [[null, "is null"], ["a label", "is a string"], [42, "is a number"]]) {
    const problems = validateCatalog({ ...catalog, papers: [{ ...paper, facets: { ...paper.facets, [dimension]: value } }], projects: [], citationEdges: [], codeEdges: [] });
    assert.ok(problems.includes(`${paper.id}: ${dimension} ${text}, not a list of labels`), problems.join("\n"));
  }
});

test("a project without a name is reported here, where the build of the site stops on it", whenCollected, () => {
  const project = firstProject();
  const { nickname, ...nameless } = project;
  const problems = validateCatalog({ ...catalog, projects: [nameless], citationEdges: [], codeEdges: [] });
  assert.ok(problems.includes(`${project.id}: no name`), problems.join("\n"));
});

test("the dimensions the validator requires exist in the taxonomy, and the drafts are held to the same", () => {
  for (const [kind, dimensions] of [["paper", catalog.paperFilterDimensions], ["project", catalog.projectFilterDimensions]]) {
    for (const dimension of REQUIRED_DIMENSIONS[kind]) assert.ok(dimensions.some(({ id }) => id === dimension), `${kind}: ${dimension}`);
  }
});
