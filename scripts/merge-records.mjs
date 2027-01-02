// Merges drafted records into a collection, together with the metadata they need: a paper by the
// date arXiv first posted it (fetched here), a project by GitHub stars (the metadata comes from the
// files fetch_repos.mjs wrote, or from a function the caller gives, as import-records.mjs does,
// which asks GitHub itself). A record lands in front of the first entry of lower rank, so the file
// keeps the order in which the website lists it, and nothing else in the file moves.
// Nothing is written before --write is given: without it the script only prints the plan.
// Usage: node scripts/merge-records.mjs [--root <collection>] <draft.mjs|draft.json>… [--meta <meta.json>]… [--require layer,package] [--write]
// An option with a value is repeated to give more than one: --meta a.json --meta b.json.
import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchArxivPapers } from "./lib/arxiv.mjs";
import { fail, parseArgs, readJson, today, writeJson } from "./lib/cli.mjs";
import { placeBy } from "./lib/intake.mjs";
import { kindOf, loadDrafts, openCollection, problemsOf, takenOf } from "./records.mjs";

const USAGE = [
  "Usage: node scripts/merge-records.mjs [--root <collection>] <draft.mjs|draft.json>… [--meta <meta.json>]… [--require layer,package] [--write]",
  "An option with a value is repeated to give more than one: --meta a.json --meta b.json.",
  "Run in the root of a collection (npm run merge), or give --root. From the skill's directory, scripts/merge_records.mjs is the same merge.",
].join("\n");
const optional = async (name, empty) => (await access(resolve(name)).then(() => true, () => false)) ? readJson(resolve(name)) : empty;

// The shape the collection's own sync writes, so that a later full sync changes nothing.
export const METADATA_FIELDS = ["description", "stars", "forks", "language", "license", "topics", "created", "pushed", "homepage", "archived", "release"];

// The key order of records written by hand, with the optional fields only when they are set.
export const paperRecord = ({ id, nickname, added, summary, summaryZh, facets, venue, code }) => ({
  id, ...(nickname ? { nickname } : {}), added, summary, summaryZh, facets,
  ...(venue ? { venue } : {}),
  ...(code?.length ? { code } : {}),
});
export const projectRecord = ({ id, repo, name, added, summary, summaryZh, facets, docs, paper, tagline }) => ({
  id, repo, name, added, summary, summaryZh, facets,
  ...(docs !== undefined ? { docs } : {}),
  ...(paper ? { paper } : {}),
  ...(tagline ? { tagline } : {}),
});

// What fetch_repos.mjs saved: { repos: { name: metadata } }. A file that is just the map of names
// to metadata is read the same way. Returns the resolver mergeRecords asks for a project's metadata.
async function metaFrom(files) {
  const fetched = {};
  for (const file of files) {
    const loaded = await readJson(file);
    const entries = loaded.repos && typeof loaded.repos === "object" ? Object.entries(loaded.repos) : Object.entries(loaded).filter(([, item]) => item && typeof item === "object");
    for (const [name, item] of entries) fetched[name] = item;
  }
  return (record) => {
    // The draft may carry the current name of a repository that was fetched under its old one.
    const key = Object.keys(fetched).find((name) => name.toLowerCase() === record.repo.toLowerCase());
    const meta = (key && fetched[key]) ?? Object.values(fetched).find((item) => item?.fullName?.toLowerCase() === record.repo.toLowerCase());
    if (!meta) return { error: `no fetched metadata for ${record.repo}; run fetch_repos.mjs and pass its meta.json with --meta` };
    if (meta.error) return { error: `${record.repo} could not be fetched: ${meta.error}` };
    if (meta.archived) return { error: `${meta.fullName ?? record.repo} is archived` };
    return { meta: Object.fromEntries(METADATA_FIELDS.map((name) => [name, meta[name]])) };
  };
}

// Merges drafts into the collection. `projectMeta(record)` answers `{ meta }` for a project, in
// the shape of the collection's sync, or `{ error }` for one that cannot be merged; by default the
// metadata is read from the `metaFiles` of fetch_repos.mjs. `report` hears the plan. Throws on what
// keeps the records from being merged, before anything is written.
export async function mergeRecords({ collection, drafts, require = null, write = false, metaFiles = [], projectMeta = null, report = console.log, log = console.error }) {
  projectMeta ??= await metaFrom(metaFiles);
  const taken = takenOf(collection);

  // 1. The drafts, against the taxonomy and the entries the collection has.
  const plan = [];
  const problems = [];
  for (const { record, file } of await loadDrafts(drafts)) {
    const kind = kindOf(record);
    const found = problemsOf(record, kind, collection, taken, require ? { require } : {});
    if (found.length) problems.push(...found.map((text) => `${record?.id ?? file}: ${text}`));
    else plan.push({ record, kind });
  }
  if (problems.length) throw new Error(`${problems.length} problem${problems.length === 1 ? "" : "s"} keep${problems.length === 1 ? "s" : ""} the records from being merged:\n  - ${problems.join("\n  - ")}\nFix the drafts, or list them with check_records.mjs.`);
  const count = (kind) => plan.filter(({ kind: of }) => of === kind).length;

  // 2. The metadata each new entry needs: what the collection has, what was fetched, and arXiv.
  const github = await optional(resolve(collection.root, "data/meta/github.json"), { synced: today(), source: "GitHub REST API", repos: {} });
  const arxiv = await optional(resolve(collection.root, "data/meta/arxiv.json"), { synced: today(), source: "arXiv API (export.arxiv.org), OAI-PMH fallback", papers: {} });
  const blockers = [];
  for (const { record } of plan.filter(({ kind }) => kind === "project")) {
    const { meta, error } = await projectMeta(record);
    if (error) blockers.push(`${record.id}: ${error}`);
    else github.repos[record.repo] = meta;
  }
  if (blockers.length) throw new Error(`${blockers.length} project${blockers.length === 1 ? "" : "s"} not merged:\n  - ${blockers.join("\n  - ")}`);

  // A paper the collection already has metadata for is not asked for again.
  const unfetched = plan.filter(({ record, kind }) => kind === "paper" && !arxiv.papers[record.id]).map(({ record }) => record.id);
  if (unfetched.length) {
    const answer = await fetchArxivPapers(unfetched, { log }).catch((error) => ({ papers: {}, missing: unfetched, unreachable: error.message }));
    Object.assign(arxiv.papers, answer.papers);
    if (answer.missing.length) throw new Error(answer.unreachable
      ? `nothing was written: arXiv did not accept the connection (${answer.unreachable}); try again later`
      : `nothing was written: arXiv has no record of ${answer.missing.join(", ")}; check the ids`);
  }

  // 3. Where each record goes: in front of the first entry whose rank is lower. An entry without a
  // rank counts as the lowest, so a new record with metadata comes before it.
  const starsOf = (note) => github.repos[note.repo]?.stars;
  const posted = (note) => arxiv.papers[note.id]?.published;
  const between = (notes, index) => `after ${notes[index === -1 ? notes.length - 2 : index - 1]?.id ?? "(the start)"}${index === -1 ? ", at the end" : `, before ${notes[index + 1].id}`}`;

  let projects = collection.projects;
  let papers = collection.papers;
  const positions = [];
  // One at a time, the highest rank first, so each lands where the website lists it.
  for (const { record } of plan.filter(({ kind }) => kind === "project").sort((a, b) => starsOf(b.record) - starsOf(a.record))) {
    const index = projects.findIndex((note) => (starsOf(note) ?? Number.NEGATIVE_INFINITY) < starsOf(record));
    projects = placeBy(projects, projectRecord(record), starsOf);
    positions.push(`${record.id.padEnd(28)} ${between(projects, index)}  (${starsOf(record).toLocaleString("en-US")} stars)`);
  }
  for (const { record } of plan.filter(({ kind }) => kind === "paper").sort((a, b) => posted(b.record).localeCompare(posted(a.record)))) {
    const index = papers.findIndex((note) => (posted(note) ?? "").localeCompare(posted(record)) < 0);
    papers = placeBy(papers, paperRecord(record), posted);
    positions.push(`${record.id.padEnd(28)} ${between(papers, index)}  (first posted ${posted(record)})`);
  }

  // Repository metadata follows the order of the project list, as after a full sync.
  const ordered = Object.fromEntries(projects.map((note) => [note.repo, github.repos[note.repo]]));
  const without = projects.filter((note) => !ordered[note.repo]).map((note) => note.repo);
  if (count("project") && without.length) throw new Error(`no GitHub metadata for ${without.join(", ")}; run the collection's own sync of projects first`);
  const files = {
    ...(count("project") ? { "data/projects.json": projects, "data/meta/github.json": { ...github, repos: ordered } } : {}),
    ...(count("paper") ? { "data/papers.json": papers, "data/meta/arxiv.json": { ...arxiv, papers: Object.fromEntries(Object.entries(arxiv.papers).sort(([a], [b]) => a.localeCompare(b))) } } : {}),
  };

  // 4. The plan, then the files.
  report(`${count("project")} project${count("project") === 1 ? "" : "s"}, ${count("paper")} paper${count("paper") === 1 ? "" : "s"}${write ? "" : " — a plan; nothing is written without --write"}:`);
  for (const line of positions) report(`  ${line}`);
  report(`  files: ${Object.keys(files).join(", ")}`);
  if (count("paper")) report("  (the citations of the new papers are not fetched here: the collection's own sync of citations does that)");
  if (write) {
    for (const [name, value] of Object.entries(files)) await writeJson(resolve(collection.root, name), value);
    report(`\nWrote ${Object.keys(files).join(", ")}.`);
  }
  return { papers: count("paper"), projects: count("project"), files: Object.keys(files), written: write, github, arxiv };
}

// The command line, shared by the collection's npm run merge and the skill's merge_records.mjs,
// which gives the usage as its own files name it. Throws on what stops it; the wrapper that runs it
// reports the message and exits.
export async function mergeMain(argv, { usage = USAGE } = {}) {
  const options = parseArgs(argv, { value: ["--root", "--records", "--meta", "--require"], flag: ["--write"] });
  const drafts = [...(options.records ?? []), ...options._];
  if (!drafts.length || options.require?.length > 1) throw new Error(usage);
  const require = options.require?.[0].split(",").map((part) => part.trim()).filter(Boolean);
  const collection = await openCollection(options.root?.[0]);
  await mergeRecords({ collection, drafts, require, write: Boolean(options.write), metaFiles: options.meta ?? [] });
  console.log(`\nNext, in ${collection.root}:${options.write ? "" : " add --write, then"} regenerate the lists (npm run readme), validate, run the tests, and build the site.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await mergeMain(process.argv.slice(2)).catch((error) => fail(error.message));
