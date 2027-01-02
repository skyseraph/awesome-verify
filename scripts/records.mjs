// Draft records and the rules they must satisfy before they are merged. The collection gives the
// rules: the dimensions and options of its data/taxonomy.js, the required dimensions and the summary
// limit of its own scripts/validate.mjs, and the entries it already has. A record is a project when
// it names a repository, and a paper otherwise. Nothing is written here; the merge is
// merge-records.mjs. The scripts of the skill (check_records.mjs, merge_records.mjs) call this file.
// Usage: node scripts/records.mjs [--root <collection>] [--kind paper|project] [--require layer,package] <draft.mjs|draft.json>…
import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { fail, parseArgs, readJson } from "./lib/cli.mjs";
import { facetProblems as facetProblemsHere, SUMMARY_LIMIT as SUMMARY_LIMIT_HERE } from "./validate.mjs";

export const ARXIV_ID = /^\d{4}\.\d{4,5}$/;
export const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const REPO = /^[A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9_.-]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CJK = /[\u4e00-\u9fff]/;
const GITHUB_REPO = /^https:\/\/github\.com\/[^/]+\/[^/?#]+$/;
// The keys a record is made of, and the order they are written in. Any other key in a draft is dropped
// when the record is merged — a facet written outside `facets`, for one — so it is reported here instead.
export const FIELDS = {
  paper: ["id", "nickname", "added", "summary", "summaryZh", "facets", "venue", "code"],
  project: ["id", "repo", "name", "added", "summary", "summaryZh", "facets", "docs", "paper", "tagline"],
};
// The fields a handoff may change on a record the collection already has; the summaries are the
// collection's own, so they change only when asked for by name.
export const COMPARED = ["summary", "summaryZh", "facets", "venue", "nickname", "code", "paper", "docs"];
const USAGE = [
  "Usage: node scripts/records.mjs [--root <collection>] [--kind paper|project] [--require layer,package] <draft.mjs|draft.json>…",
  "Run in the root of a collection, or give --root. From the skill's directory, scripts/check_records.mjs is the same check.",
].join("\n");

const exists = (path) => access(path).then(() => true, () => false);

// The collection of a project root: its taxonomy, the entries it has, the ids they take, and the
// rules its own validator keeps. Throws on what is missing, with what to do about it.
export async function openCollection(root = process.cwd()) {
  root = resolve(root);
  const taxonomyFile = resolve(root, "data/taxonomy.js");
  if (!(await exists(taxonomyFile))) throw new Error(`no data/taxonomy.js under ${root}: give the root of the collection with --root`);
  const taxonomy = await import(pathToFileURL(taxonomyFile).href);
  if (!taxonomy.paperDimensions || !taxonomy.projectDimensions) throw new Error(`${taxonomyFile} exports no paperDimensions and projectDimensions`);
  const optional = async (name) => (await exists(resolve(root, name)) ? readJson(resolve(root, name)) : []);
  const [papers, projects] = await Promise.all([optional("data/papers.json"), optional("data/projects.json")]);
  // What the collection's own validator enforces, when it exports it: the dimensions every record
  // must carry, the limit of a summary, and the function that judges the labels (it knows a
  // conditional dimension, `onlyWhen`). A validator from before these were exported enforces none of
  // them here, rather than the dimensions of another topic.
  const validator = resolve(root, "scripts/validate.mjs");
  const rules = (await exists(validator)) ? await import(pathToFileURL(validator).href).catch(() => ({})) : {};
  if (!rules.REQUIRED_DIMENSIONS) console.error(`${validator} exports no REQUIRED_DIMENSIONS: no dimension is treated as required (update the collection's scripts from the scaffold)`);
  return {
    root,
    taxonomy,
    papers,
    projects,
    required: rules.REQUIRED_DIMENSIONS ?? { paper: [], project: [] },
    summaryLimit: rules.SUMMARY_LIMIT ?? SUMMARY_LIMIT_HERE,
    facetProblems: rules.facetProblems ?? facetProblemsHere,
    paperIds: new Set(papers.map((note) => note.id)),
    projectIds: new Set(projects.map((note) => note.id)),
    projectRepos: new Map(projects.map((note) => [note.repo.toLowerCase(), note.id])),
    // The taxonomy as it is written, for the validator's facetProblems to read.
    dimensions: { paper: taxonomy.paperDimensions, project: taxonomy.projectDimensions },
  };
}

// Drafts are JSON (a record or a list of records) or an ES module whose default export is that;
// a record may also be given as it is, as import-records.mjs gives the ones it prepared.
export async function loadDrafts(files) {
  const drafts = [];
  for (const file of files) {
    if (file && typeof file === "object") {
      for (const record of Array.isArray(file) ? file : [file]) drafts.push({ record, file: "(a record given as it is)" });
      continue;
    }
    const path = resolve(file);
    const records = /\.json$/i.test(path) ? await readJson(path) : (await import(pathToFileURL(path).href)).default;
    if (records === undefined || records === null) throw new Error(`${file}: no records`);
    for (const record of Array.isArray(records) ? records : [records]) drafts.push({ record, file });
  }
  return drafts;
}

export const kindOf = (record, forced) => {
  const kind = forced ?? (record.repo ? "project" : "paper");
  if (!["paper", "project"].includes(kind)) throw new Error(`unknown kind ${kind}`);
  return kind;
};

// The ids and repositories taken already: those of the collection, and of the drafts checked before.
export const takenOf = (collection) => ({ ids: new Set([...collection.paperIds, ...collection.projectIds]), repos: new Set(collection.projectRepos.keys()) });

// What keeps a record from being merged, as sentences. `taken` carries the ids and repositories
// seen so far, so that two drafts cannot take the same one. `require` replaces the dimensions the
// collection's validator requires; by default they are read from it, so a draft written for another
// taxonomy is not held to the sample's.
export function problemsOf(record, kind, collection, taken, { require } = {}) {
  const problems = [];
  const say = (text) => problems.push(text);
  const dimensions = collection.dimensions[kind];
  const required = require ?? collection.required[kind] ?? [];

  if (!record || typeof record !== "object") return ["the record is not an object"];
  for (const key of Object.keys(record)) if (!FIELDS[kind].includes(key)) say(`unknown key "${key}": it would be dropped when the record is merged (a facet belongs inside "facets")`);
  if (kind === "paper") {
    if (!ARXIV_ID.test(record.id ?? "")) say("the id is not an arXiv id such as 2405.15793");
    else if (taken.ids.has(record.id)) say(`${record.id} is already in the collection or in another draft`);
    if (record.nickname !== undefined && typeof record.nickname !== "string") say("nickname must be a string, or left out");
    if (record.code !== undefined && !Array.isArray(record.code)) say("code must be a list of repository links");
    for (const link of record.code ?? []) if (!GITHUB_REPO.test(link)) say(`code link is not an HTTPS repository address without a trailing slash: ${link}`);
    if ((record.venue?.length ?? 0) > 80) say("venue has more than 80 characters");
  } else {
    if (!PROJECT_ID.test(record.id ?? "")) say("the id must be lower-case letters, digits, and hyphens");
    else if (taken.ids.has(record.id)) say(`${record.id} is already in the collection or in another draft`);
    if (!REPO.test(record.repo ?? "")) say("repo must be owner/name");
    else if (taken.repos.has(record.repo.toLowerCase())) say(`${record.repo} is already in the collection or in another draft`);
    if (!record.name?.trim()) say("name is empty");
    if (record.docs !== undefined && record.docs !== null && record.docs !== "" && !/^https:\/\//.test(record.docs)) say("docs must be an HTTPS address, an empty string for the repository homepage, or null for none");
    if (record.paper && !collection.paperIds.has(record.paper)) say(`paper ${record.paper} is not in the collection; add the paper first`);
    if (record.paper && !ARXIV_ID.test(record.paper)) say("paper must be an arXiv id");
  }

  if (!DATE.test(record.added ?? "")) say("added is not a date written YYYY-MM-DD");
  for (const field of ["summary", "summaryZh"]) {
    const text = record[field] ?? "";
    if (!text.trim()) say(`${field} is empty`);
    else if (text.includes("\n")) say(`${field} runs over several lines`);
    else if (text.length > collection.summaryLimit) say(`${field} has ${text.length} characters; the limit is ${collection.summaryLimit}`);
  }
  if (!CJK.test(record.summaryZh ?? "")) say("summaryZh contains no Chinese text");

  // The labels are judged as the collection's own validator judges them, by its function.
  for (const text of collection.facetProblems(record, dimensions, required)) say(text);

  if (record.id !== undefined) taken.ids.add(record.id);
  if (kind === "project" && record.repo) taken.repos.add(record.repo.toLowerCase());
  return problems;
}

// Checks drafted records against the collection and prints what keeps each from being merged.
// Returns the counts; the command line exits with 1 when there is a problem.
export async function checkRecords({ collection, files, kind = null, require = null }) {
  const drafts = await loadDrafts(files);
  const taken = takenOf(collection);
  const counts = { paper: 0, project: 0 };
  let problems = 0;
  for (const { record, file } of drafts) {
    const of = kindOf(record, kind);
    counts[of] += 1;
    const found = problemsOf(record, of, collection, taken, require ? { require } : {});
    problems += found.length;
    const sizes = `${String((record.summary ?? "").length).padStart(3)} / ${String((record.summaryZh ?? "").length).padStart(3)}`;
    console.log(`${(record.id ?? "?").padEnd(30)} ${sizes} chars  ${record.repo ?? "paper"}${found.length ? `\n${found.map((text) => `    ✗ ${text}`).join("\n")}` : ""}`);
  }
  console.log(`\n${counts.project} project${counts.project === 1 ? "" : "s"}, ${counts.paper} paper${counts.paper === 1 ? "" : "s"}, ${problems} problem${problems === 1 ? "" : "s"}${problems ? "" : `; the limit of a summary here is ${collection.summaryLimit} characters`}.`);
  return { counts, problems };
}

// The command line: scripts/records.mjs in a collection, and check_records.mjs in the skill, which
// gives the usage as its own files name it. Throws on what stops it; the wrapper that runs it
// reports the message and exits.
export async function checkMain(argv, { usage = USAGE } = {}) {
  const options = parseArgs(argv, { value: ["--root", "--kind", "--require"] });
  if (!options._.length || options.kind?.length > 1 || options.require?.length > 1) throw new Error(usage);
  const require = options.require?.[0].split(",").map((part) => part.trim()).filter(Boolean);
  const collection = await openCollection(options.root?.[0]);
  const { problems } = await checkRecords({ collection, files: options._, kind: options.kind?.[0], require });
  process.exitCode = problems ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await checkMain(process.argv.slice(2)).catch((error) => fail(error.message));
