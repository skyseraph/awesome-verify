// Turns the answers of an issue form into a record for data/papers.json or data/projects.json and
// says what is missing before the entry can be drafted. Pure functions: no files, no network.
import { SUMMARY_LIMIT } from "../validate.mjs";
import { forms } from "./forms.mjs";

const CJK = /[\u4e00-\u9fff]/;
const ARXIV_ID = /^\d{4}\.\d{4,5}$/;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

const squash = (text = "") => String(text ?? "").replace(/\s+/g, " ").trim();
export const today = () => new Date().toISOString().slice(0, 10);

// The arXiv id inside a link, a PDF address, or a bare id, whatever its version suffix.
export const arxivIdOf = (text) => /\b(\d{4}\.\d{4,5})(?!\d)/.exec(String(text ?? ""))?.[1] ?? null;

// "owner/name" from a repository link or from the owner and name alone.
export function repoOf(text) {
  const match = /^(?:https?:\/\/(?:www\.)?github\.com\/)?([A-Za-z0-9][A-Za-z0-9_.-]*)\/([A-Za-z0-9_.-]+?)(?:\.git)?[/?#]*$/i.exec(squash(text));
  return match ? `${match[1]}/${match[2]}` : null;
}

// A page address from a name: lower case, letters and digits, hyphens between words.
export const slugOf = (text) => squash(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// The labels a form collects, checked against its options; a value the form does not offer is reported.
function facetsOf(form, answers, problems) {
  const facets = {};
  for (const field of form.fields.filter((item) => item.facet)) {
    const offered = new Set(field.options.map(({ value }) => value));
    const chosen = answers[field.id] ?? [];
    facets[field.facet] = chosen.filter((value) => offered.has(value));
    for (const value of chosen) if (!offered.has(value)) problems.push(`“${value}” is not an option under “${field.label}”`);
    if (field.facetRequired && facets[field.facet].length === 0) problems.push(`choose at least one option under “${field.label}”`);
  }
  return facets;
}

function checkSummaries(answers, problems) {
  const summary = squash(answers.summary);
  const summaryZh = squash(answers.summaryZh);
  if (!summary) problems.push("write the English summary");
  else if (summary.length > SUMMARY_LIMIT) problems.push(`the English summary has ${summary.length} characters; the limit is ${SUMMARY_LIMIT}`);
  if (summaryZh.length > SUMMARY_LIMIT) problems.push(`the Chinese summary has ${summaryZh.length} characters; the limit is ${SUMMARY_LIMIT}`);
  if (summaryZh && !CJK.test(summaryZh)) problems.push("the Chinese summary contains no Chinese text");
  return { summary, summaryZh };
}

// Official code repositories as HTTPS links without a trailing slash or .git.
function codeLinks(text, problems) {
  return squash(text).split(/\s+/).filter(Boolean).map((link) => link.replace(/\.git$/, "").replace(/\/$/, "")).filter((link) => {
    if (/^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(link)) return true;
    problems.push(`“${link}” is not a GitHub repository link`);
    return false;
  });
}

// A record for data/papers.json or data/projects.json from the answers of its form, with the
// reasons it cannot be drafted yet, in the order of the form's fields. `duplicateOf` names an
// entry that is already in the collection.
export function propose(kind, answers, { added = today(), papers = [], projects = [] } = {}) {
  const form = forms[kind];
  if (!form) throw new Error(`Unknown kind ${kind}`);
  const facetProblems = [];
  const facets = facetsOf(form, answers, facetProblems);
  const summaryProblems = [];
  const { summary, summaryZh } = checkSummaries(answers, summaryProblems);
  const confirmation = (answers.confirmation ?? []).includes("confirmed") ? [] : ["tick the confirmation box"];

  if (kind === "paper") {
    const id = arxivIdOf(answers.arxiv);
    const idProblems = id && ARXIV_ID.test(id) ? [] : ["give the paper's arXiv link or id"];
    if (id && !idProblems.length && papers.some((note) => note.id === id)) return { record: null, problems: [], duplicateOf: `papers/${id}` };
    const fieldProblems = [];
    const venue = squash(answers.venue);
    if (venue.length > 80) fieldProblems.push("the venue has more than 80 characters");
    const code = codeLinks(answers.code, fieldProblems);
    const record = { id: id ?? "", nickname: squash(answers.nickname), added, summary, summaryZh, facets, ...(venue ? { venue } : {}), code };
    return { record, problems: [...idProblems, ...facetProblems, ...summaryProblems, ...fieldProblems, ...confirmation], duplicateOf: null };
  }

  const repo = repoOf(answers.repo);
  const idProblems = [];
  if (!repo) idProblems.push("give the repository's link or its owner/name");
  else if (projects.some((note) => note.repo.toLowerCase() === repo.toLowerCase())) {
    const existing = projects.find((note) => note.repo.toLowerCase() === repo.toLowerCase());
    return { record: null, problems: [], duplicateOf: `projects/${existing.id}` };
  }
  const fieldProblems = [];
  const [owner, repository] = repo ? repo.split("/") : ["", ""];
  const name = squash(answers.name) || repository;
  const taken = new Set(projects.map((note) => note.id));
  // The page address comes from the name; when it is taken, the owner tells the two apart.
  let id = slugOf(name) || slugOf(repository);
  if (taken.has(id)) id = `${id}-${slugOf(owner)}`;
  if (!PROJECT_ID.test(id)) idProblems.push("the project name cannot be turned into a page address");
  else if (taken.has(id)) idProblems.push(`the address ${id} is already taken`);
  const paper = arxivIdOf(answers.paper);
  if (squash(answers.paper) && !paper) fieldProblems.push("the linked paper must be given as an arXiv id");
  else if (paper && !papers.some((note) => note.id === paper)) fieldProblems.push(`paper ${paper} is not in the collection yet; add it first`);
  const docs = squash(answers.docs);
  if (docs && !/^https:\/\//.test(docs)) fieldProblems.push("the documentation link must start with https://");
  const record = { id, repo: repo ?? "", name, added, summary, summaryZh, facets, docs, ...(paper ? { paper } : {}) };
  return { record, problems: [...idProblems, ...facetProblems, ...summaryProblems, ...fieldProblems, ...confirmation], duplicateOf: null };
}

// Puts a record in front of the first entry whose rank is lower. An entry without a rank counts as
// the lowest (the empty string where the rank is a date, so that it sorts before every date), so a
// new record with metadata comes before it.
export function placeBy(notes, record, rankOf) {
  const lowest = (value) => value ?? (typeof rankOf(record) === "string" ? "" : Number.NEGATIVE_INFINITY);
  const rank = lowest(rankOf(record));
  const index = notes.findIndex((note) => lowest(rankOf(note)) < rank);
  const placed = [...notes];
  placed.splice(index === -1 ? notes.length : index, 0, record);
  return placed;
}

// What a reviewer may still want to complete, as the validator and the form see it.
export function suggestions(form, record) {
  const empty = form.fields.filter((field) => field.facet && !field.facetRequired && !(record.facets[field.facet] ?? []).length);
  return empty.map((field) => `No ${field.label.split(" / ")[0].toLowerCase()} given; add one if it applies.`);
}
