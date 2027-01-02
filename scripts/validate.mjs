// Checks the curated data against the taxonomy and the synced metadata, then prints a summary.
// Usage: node scripts/validate.mjs
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { paperDimensions, projectDimensions } from "../data/taxonomy.js";
import { loadCatalog } from "./lib/load.mjs";

const ARXIV_ID = /^\d{4}\.\d{4,5}$/;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const GITHUB_REPO = /^https:\/\/github\.com\/[^/]+\/[^/?#]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CJK = /[\u4e00-\u9fff]/;
// Summaries are one or two sentences on a card; longer ones break the layout.
export const SUMMARY_LIMIT = 900;
// The dimensions every record must carry. A collection of another topic changes this with its
// taxonomy; records.mjs reads it from here, so that a draft is checked by the same rule.
export const REQUIRED_DIMENSIONS = { paper: ["contribution", "layer"], project: ["layer", "package"] };

const optionsOf = (dimensions) => Object.fromEntries(dimensions.map(({ id, options }) => [id, new Set(options.map(({ value }) => value))]));

function checkSummary(entry, problems) {
  for (const field of ["summary", "summaryZh"]) {
    const text = entry[field];
    if (!text?.trim()) problems.push(`${entry.id}: ${field} is empty`);
    else if (text.includes("\n")) problems.push(`${entry.id}: ${field} spans several lines`);
    else if (text.length > SUMMARY_LIMIT) problems.push(`${entry.id}: ${field} has ${text.length} characters (limit ${SUMMARY_LIMIT})`);
  }
  if (entry.summaryZh && !CJK.test(entry.summaryZh)) problems.push(`${entry.id}: summaryZh has no Chinese text`);
}

// What is wrong with the labels of an entry, as sentences that name the dimension but not the entry.
// `dimensions` is the list the taxonomy gives (an option outside it is reported, and so is a label
// list that is not a list: null, a single string); `required` names the dimensions every entry must
// carry. A dimension filled only under a condition on another one (`onlyWhen`, as the upstream type
// only in the upstream stage) must be empty everywhere else. The same function serves the drafts a
// script checks before a merge (records.mjs), so a draft and the collection are judged alike.
export function facetProblems(entry, dimensions, required = []) {
  const problems = [];
  const facets = entry.facets ?? {};
  const options = optionsOf(dimensions);
  for (const [dimension, values] of Object.entries(facets)) {
    const known = options[dimension];
    if (!known) {
      problems.push(`unknown dimension ${dimension}`);
      continue;
    }
    if (!Array.isArray(values)) {
      problems.push(`${dimension} is ${values === null ? "null" : `a ${typeof values}`}, not a list of labels`);
      continue;
    }
    for (const value of values) if (!known.has(value)) problems.push(`${dimension} has a value outside the taxonomy: ${value}`);
  }
  for (const dimension of required) {
    if (!options[dimension]) problems.push(`the taxonomy has no dimension "${dimension}" that is required`);
    else if (!facets[dimension]?.length) problems.push(`no ${dimension}`);
  }
  for (const { id, onlyWhen } of dimensions) {
    if (!onlyWhen || !facets[id]?.length) continue;
    if (!(facets[onlyWhen.dimension] ?? []).some((value) => onlyWhen.values.includes(value))) {
      problems.push(`${id} is filled although ${onlyWhen.dimension} has none of ${onlyWhen.values.join(", ")}`);
    }
  }
  return problems;
}

function checkPapers(papers, problems) {
  const ids = new Set();
  for (const paper of papers) {
    if (ids.has(paper.id)) problems.push(`duplicate paper id ${paper.id}`);
    ids.add(paper.id);
    if (!ARXIV_ID.test(paper.id)) problems.push(`${paper.id}: not an arXiv id`);
    for (const field of ["title", "abstract", "summary", "summaryZh"]) if (!paper[field]?.trim()) problems.push(`${paper.id}: ${field} is empty`);
    if (!paper.authors?.length) problems.push(`${paper.id}: no authors`);
    if (!DATE.test(paper.published)) problems.push(`${paper.id}: bad publication date ${paper.published}`);
    if (paper.status === "accepted" && !paper.venue.trim()) problems.push(`${paper.id}: accepted without a venue`);
    if (paper.status === "preprint" && paper.venue !== "arXiv preprint") problems.push(`${paper.id}: preprint labelled ${paper.venue}`);
    if (paper.arxiv !== `https://arxiv.org/abs/${paper.id}`) problems.push(`${paper.id}: arXiv link does not match the id`);
    for (const url of paper.code ?? []) if (!GITHUB_REPO.test(url)) problems.push(`${paper.id}: code link is not a repository URL: ${url}`);
    checkSummary(paper, problems);
    for (const text of facetProblems(paper, paperDimensions, REQUIRED_DIMENSIONS.paper)) problems.push(`${paper.id}: ${text}`);
  }
}

function checkProjects(projects, paperIds, problems) {
  const ids = new Set();
  for (const project of projects) {
    if (ids.has(project.id)) problems.push(`duplicate project id ${project.id}`);
    ids.add(project.id);
    if (!PROJECT_ID.test(project.id)) problems.push(`${project.id}: not a valid project id`);
    // A project without a name has no label to draw by: the build of the site stops on it, so it is
    // reported here first.
    if (!project.nickname?.trim()) problems.push(`${project.id}: no name`);
    if (!project.title?.trim()) problems.push(`${project.id}: no description`);
    if (project.url !== `https://github.com/${project.repo}`) problems.push(`${project.id}: repository link does not match ${project.repo}`);
    for (const field of [project.created, project.pushed]) if (!DATE.test(field ?? "")) problems.push(`${project.id}: bad date ${field}`);
    if (!(project.stars >= 0)) problems.push(`${project.id}: star count is not a number`);
    if (project.docs && !/^https:\/\//.test(project.docs)) problems.push(`${project.id}: docs link is not an HTTPS URL: ${project.docs}`);
    if (project.paper && !paperIds.has(project.paper)) problems.push(`${project.id}: links paper ${project.paper}, which is not in the collection`);
    checkSummary(project, problems);
    for (const text of facetProblems(project, projectDimensions, REQUIRED_DIMENSIONS.project)) problems.push(`${project.id}: ${text}`);
  }
}

function checkTaxonomy(dimensions, label, problems) {
  const ids = new Set();
  for (const dimension of dimensions) {
    if (ids.has(dimension.id)) problems.push(`${label} taxonomy: duplicate dimension ${dimension.id}`);
    ids.add(dimension.id);
    const values = dimension.options.map(({ value }) => value);
    if (new Set(values).size !== values.length) problems.push(`${label} taxonomy: dimension ${dimension.id} repeats an option`);
    // Every option carries a Chinese label and a description in both languages.
    for (const item of dimension.help.items) {
      for (const field of ["labelZh", "description", "descriptionZh"]) {
        if (!item[field]?.trim()) problems.push(`${label} taxonomy: ${dimension.id} / ${item.value} has no ${field}`);
      }
    }
  }
}

// Returns the problems found; an empty list means the collection is consistent.
export function validateCatalog({ papers, projects, citationEdges, codeEdges }) {
  const problems = [];
  checkTaxonomy(paperDimensions, "paper", problems);
  checkTaxonomy(projectDimensions, "project", problems);
  checkPapers(papers, problems);
  checkProjects(projects, new Set(papers.map((paper) => paper.id)), problems);
  const paperIds = new Set(papers.map((paper) => paper.id));
  const projectIds = new Set(projects.map((project) => project.id));
  for (const edge of citationEdges ?? []) {
    if (!paperIds.has(edge.source) || !paperIds.has(edge.target)) problems.push(`citation edge outside the collection: ${edge.source} → ${edge.target}`);
  }
  const seen = new Set();
  for (const edge of codeEdges ?? []) {
    const key = `${edge.source}→${edge.target}`;
    if (seen.has(key)) problems.push(`duplicate code edge ${key}`);
    seen.add(key);
    if (!paperIds.has(edge.source) || !projectIds.has(edge.target)) problems.push(`code edge outside the collection: ${key}`);
  }
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalog = await loadCatalog();
  const problems = validateCatalog(catalog);
  const venues = catalog.papers.filter((paper) => paper.status === "accepted").length;
  console.log(`${catalog.papers.length} papers (${venues} published, ${catalog.papers.filter((paper) => paper.code.length).length} with code) · ${catalog.projects.length} projects · ${catalog.citationEdges.length} citation links · ${catalog.codeEdges.length} code links`);
  console.log(`Metadata synced ${Object.values(catalog.synced).join(", ")}`);
  for (const problem of problems) console.error(`ERROR ${problem}`);
  if (problems.length) {
    console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"} found.`);
    process.exitCode = 1;
  } else console.log("The collection is consistent.");
}
