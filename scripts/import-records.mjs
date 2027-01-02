// Imports a handoff from tech-insight: the paper and project drafts another repository of
// knowledge prepared, with a manifest (handoff.json) that says what they are. Every record of the
// handoff is compared with the collection and sorted: new (the collection has no such id), differing
// (the collection has it, and one of the compared fields differs), or the same. Records the
// collection has and the handoff does not are left as they are, and counted.
// Nothing is written without --write. With it, the new records are merged as merge-records.mjs
// merges a draft — papers first, then projects, since a project names its paper — with the metadata
// fetched here: papers from arXiv, projects from GitHub. A new record's `added` is the day of the
// import and a project's `name` is its repository's name (the handoff's values are not taken); a
// new paper's citation count starts from the handoff's when the collection has none. --update
// names the fields by which the differing records are brought to the handoff's text; the summaries
// are the collection's own and change only when asked for by name.
// A handoff of the first format (batch files and no handoff.json) is read the same way, with every
// record compared; a handoff with a `delta` section is compared on the records the delta names.
// Usage: node scripts/import-records.mjs <handoff dir> [--root <collection>] [--update field,field] [--write]
import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchArxivPapers } from "./lib/arxiv.mjs";
import { fail, parseArgs, readJson, today, writeJson } from "./lib/cli.mjs";
import { fetchProjectMeta, githubHeaders } from "./lib/github.mjs";
import { paperRecord, projectRecord, mergeRecords } from "./merge-records.mjs";
import { renderPages } from "./generate-readme.mjs";
import { COMPARED, FIELDS, openCollection, problemsOf, takenOf } from "./records.mjs";

export const SCHEMA = "tech-insight-handoff/1";
const USAGE = "Usage: node scripts/import-records.mjs <handoff dir> [--root <collection>] [--update field,field] [--write]";
const show = (value) => {
  const text = JSON.stringify(value) ?? String(value);
  return text.length > 100 ? `${text.slice(0, 99)}…` : text;
};

// The handoff package: its manifest (when it has one), its batches in order, and what it skipped.
export async function readHandoff(dir) {
  const files = (await readdir(dir)).sort();
  const batches = async (kind) => {
    const records = [];
    for (const file of files.filter((name) => new RegExp(`^${kind}-batch-\\d+\\.json$`).test(name))) {
      const list = await readJson(resolve(dir, file)).catch((error) => { throw new Error(`${file}: ${error.message}`); });
      if (!Array.isArray(list)) throw new Error(`${file} holds no list of records`);
      records.push(...list.map((record) => ({ record, file })));
    }
    return records;
  };
  const [papers, projects] = await Promise.all([batches("papers"), batches("projects")]);
  if (!papers.length && !projects.length) throw new Error(`no papers-batch-*.json or projects-batch-*.json under ${dir}: give the directory of the handoff`);
  const optional = async (name) => readJson(resolve(dir, name)).catch((error) => { if (error.code === "ENOENT") return null; throw new Error(`${name}: ${error.message}`); });
  return { dir, manifest: await optional("handoff.json"), skipped: (await optional("skipped.json")) ?? [], papers, projects };
}

// The ids a list of the delta section names, as one set whatever their shape: plain ids, records
// with an id, or an object with a list for each kind.
const idsOf = (list) => new Set((Array.isArray(list) ? list : Object.values(list ?? {}).flat()).flatMap((item) => (typeof item === "string" ? [item] : typeof item?.id === "string" ? [item.id] : [])));

// Checks the manifest against the batches and reads what it carries for the import: the citation
// count of each paper, and the records a delta limits the comparison to. A package whose counts or
// ids do not match its files is refused: it was not written by the exporter as it is now.
export function readManifest(handoff) {
  const manifest = handoff.manifest;
  const notes = [];
  if (!manifest) {
    notes.push("this handoff has no handoff.json: every record is compared with the collection (a handoff of the first format)");
    return { citationsOf: new Map(), only: null, notes };
  }
  if (manifest.schema !== SCHEMA) notes.push(`handoff.json says schema "${manifest.schema}"; it is read as ${SCHEMA}`);
  const counts = { papers: handoff.papers.length, projects: handoff.projects.length, skipped: handoff.skipped.length };
  for (const kind of ["papers", "projects", "skipped"]) {
    if (manifest.counts?.[kind] !== undefined && manifest.counts[kind] !== counts[kind]) throw new Error(`handoff.json counts ${manifest.counts[kind]} ${kind}, the package holds ${counts[kind]}: export the handoff again`);
  }
  for (const kind of ["papers", "projects"]) {
    const listed = (manifest.records?.[kind] ?? []).map(({ id }) => id);
    if (listed.length && (listed.length !== handoff[kind].length || listed.some((id, index) => id !== handoff[kind][index].record.id))) throw new Error(`handoff.json lists ${listed.length} ${kind} that do not match the batch files in order: export the handoff again`);
  }
  // The citations the handoff brings along, by paper.
  const citationsOf = new Map((manifest.records?.papers ?? []).filter(({ citations }) => Number.isInteger(citations)).map(({ id, citations, citations_source }) => [id, { citations, source: citations_source ?? "tech-insight handoff" }]));
  let only = null;
  if (manifest.delta) {
    const { added, changed } = manifest.delta;
    only = new Set([...idsOf(added?.papers ?? added), ...idsOf(added?.projects), ...idsOf(changed?.papers ?? changed), ...idsOf(changed?.projects)]);
    if (!only.size) throw new Error("handoff.json has a delta section that names no record");
    notes.push(`the handoff is a delta: ${idsOf(added?.papers ?? added).size + idsOf(added?.projects).size} added and ${idsOf(changed?.papers ?? changed).size + idsOf(changed?.projects).size} changed since the one before; the other records are not compared`);
  }
  return { citationsOf, only, notes };
}

// Two values as the handoff and the collection may spell the same thing: objects by their keys in
// order, a missing field and an empty one as different (the record omits what it does not have).
// An optional field that is empty ("", [], null) and one that is left out are the same thing.
const canonical = (value) => {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) return null;
  return value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])])) : value;
};
const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

// Sorts every record of the handoff against the collection. `compared` are the fields that make a
// record differ; `only`, when given, limits the comparison to those ids.
export function classify(handoff, collection, { compared = COMPARED, only = null } = {}) {
  const sorted = { new: { paper: [], project: [] }, differ: { paper: [], project: [] }, same: { paper: 0, project: 0 }, outside: { paper: 0, project: 0 } };
  const have = { paper: new Map(collection.papers.map((note) => [note.id, note])), project: new Map(collection.projects.map((note) => [note.id, note])) };
  const byRepo = collection.projectRepos;
  for (const [kind, list] of [["paper", handoff.papers], ["project", handoff.projects]]) {
    for (const { record, file } of list) {
      if (only && !only.has(record.id)) { sorted.outside[kind] += 1; continue; }
      // A project is found by its repository too, whatever id the collection gave it.
      const existing = have[kind].get(record.id) ?? (kind === "project" && record.repo ? have.project.get(byRepo.get(record.repo.toLowerCase())) : undefined);
      if (!existing) { sorted.new[kind].push({ record, file }); continue; }
      const changes = compared.filter((field) => !same(record[field], existing[field])).map((field) => ({ field, before: existing[field], after: record[field] }));
      if (changes.length) sorted.differ[kind].push({ record, file, existing, changes });
      else sorted.same[kind] += 1;
    }
  }
  const inHandoff = { paper: new Set(handoff.papers.map(({ record }) => record.id)), project: new Set(handoff.projects.map(({ record }) => record.id)) };
  sorted.onlyInCollection = {
    paper: collection.papers.filter((note) => !inHandoff.paper.has(note.id)).length,
    project: collection.projects.filter((note) => !inHandoff.project.has(note.id)).length,
  };
  return sorted;
}

// The record as it is merged: the keys the collection knows, `added` being the day of the import
// and a project's `name` its repository's name.
const prepared = (record, kind, added = today()) => ({
  ...Object.fromEntries(Object.entries(record).filter(([key]) => FIELDS[kind].includes(key))),
  added,
  ...(kind === "project" && record.repo ? { name: record.repo.split("/")[1] } : {}),
});

// The plan of an import: the sorted records, the new ones the collection can take (and those it
// cannot, with why), and the differing records --update would change, field by field.
export async function planImport({ handoff, collection, update = [] }) {
  const { citationsOf, only, notes } = readManifest(handoff);
  const sorted = classify(handoff, collection, { only });
  const importable = { paper: [], project: [] };
  const blocked = [];
  const taken = takenOf(collection);
  for (const [kind, list] of [["paper", sorted.new.paper], ["project", sorted.new.project]]) {
    for (const { record, file } of list) {
      // A project's paper may be among the papers imported in the same run: they count as in the collection.
      const view = { ...collection, paperIds: new Set([...collection.paperIds, ...importable.paper.map(({ record: { id } }) => id)]) };
      const found = problemsOf(prepared(record, kind), kind, view, taken);
      if (found.length) blocked.push({ id: record.id ?? file, kind, why: found.join("; ") });
      else importable[kind].push({ record: prepared(record, kind), file });
    }
  }
  const changes = { paper: [], project: [] };
  for (const [kind, list] of [["paper", sorted.differ.paper], ["project", sorted.differ.project]]) {
    for (const { record, existing, changes: all } of list) {
      const fields = all.filter(({ field }) => update.includes(field));
      if (!fields.length) continue;
      const updated = kind === "paper" ? paperRecord({ ...existing, ...Object.fromEntries(fields.map(({ field, after }) => [field, after])) }) : projectRecord({ ...existing, ...Object.fromEntries(fields.map(({ field, after }) => [field, after])) });
      // The record with the handoff's fields must still satisfy the collection.
      const without = { ids: new Set([...taken.ids].filter((id) => id !== existing.id)), repos: new Set([...taken.repos].filter((repo) => repo !== existing.repo?.toLowerCase())) };
      const found = problemsOf(updated, kind, collection, without);
      if (found.length) blocked.push({ id: existing.id, kind, why: `not updated: ${found.join("; ")}` });
      else changes[kind].push({ existing, updated, fields });
    }
  }
  return { sorted, importable, blocked, changes, citationsOf, notes };
}

// The report: counts and details, as the command prints them with or without --write.
export function printReport({ handoff, sorted, importable, blocked, changes, notes, update }) {
  const n = (list) => list.length;
  const count = (kind) => `${n(sorted.new[kind])} ${kind}${n(sorted.new[kind]) === 1 ? "" : "s"}`;
  console.log(`Handoff ${handoff.dir}`);
  const manifest = handoff.manifest;
  if (manifest) {
    const source = manifest.source ?? {};
    console.log(`  ${manifest.schema ?? "(no schema)"}, generated ${manifest.generated ?? "?"}${source.domain ? `, from "${source.domain}"` : ""}${source.author ? ` by ${source.author}` : ""}`);
  }
  for (const note of notes) console.log(`  ${note}`);
  console.log(`  ${n(handoff.papers)} paper${n(handoff.papers) === 1 ? "" : "s"}, ${n(handoff.projects)} project${n(handoff.projects) === 1 ? "" : "s"}${handoff.skipped.length ? `, ${n(handoff.skipped)} skipped upstream` : ""}`);
  console.log(`\nNew: ${count("paper")}, ${count("project")}${blocked.length ? `; ${importable.paper.length + importable.project.length} can be merged` : ""}`);
  for (const { record } of [...sorted.new.paper, ...sorted.new.project]) console.log(`  ${record.id}`);
  const differing = [...sorted.differ.paper, ...sorted.differ.project];
  console.log(`Differ: ${n(sorted.differ.paper)} paper${n(sorted.differ.paper) === 1 ? "" : "s"}, ${n(sorted.differ.project)} project${n(sorted.differ.project) === 1 ? "" : "s"}${update.length ? ` (--update ${update.join(", ")})` : ""}`);
  for (const { record, existing, changes: all } of differing) {
    console.log(`  ${record.id}${existing.id !== record.id ? ` (in the collection as ${existing.id})` : ""}`);
    for (const { field, before, after } of all) console.log(`    ${field}: ${show(before)} → ${show(after)}${update.includes(field) ? "" : "  (kept)"}`);
  }
  console.log(`Same: ${sorted.same.paper} paper${sorted.same.paper === 1 ? "" : "s"}, ${sorted.same.project} project${sorted.same.project === 1 ? "" : "s"}`);
  const outside = sorted.outside.paper + sorted.outside.project;
  if (outside) console.log(`Not compared (outside the delta): ${outside}`);
  else console.log(`Only in the collection: ${sorted.onlyInCollection.paper} papers, ${sorted.onlyInCollection.project} projects (left as they are)`);
  if (blocked.length) {
    console.log(`\nNot imported: ${blocked.length}`);
    for (const { id, why } of blocked) console.log(`  ${id}: ${why}`);
  }
  if (changes.paper.length + changes.project.length) {
    console.log(`\nUpdated with --update: ${changes.paper.length} paper${changes.paper.length === 1 ? "" : "s"}, ${changes.project.length} project${changes.project.length === 1 ? "" : "s"}`);
    for (const { existing, fields } of [...changes.paper, ...changes.project]) for (const { field, before, after } of fields) console.log(`  ${existing.id}  ${field}: ${show(before)} → ${show(after)}`);
  }
}

// Writes the import: the updates, the new papers (their metadata seeded first, their citation
// counts where the collection has none), then the new projects with the metadata GitHub gives,
// then the README and the complete lists. A record GitHub or arXiv will not vouch for is left out
// and reported, not merged without metadata.
export async function writeImport({ handoff, collection, plan, log = console.error }) {
  const root = collection.root;
  const { importable, changes, citationsOf } = plan;
  // The records the merge writes below are the collection as it was opened, so the updates go into it too.
  for (const [kind, name, list] of [["paper", "data/papers.json", "papers"], ["project", "data/projects.json", "projects"]]) {
    if (!changes[kind].length) continue;
    const byId = new Map(changes[kind].map(({ existing, updated }) => [existing.id, updated]));
    const notes = await readJson(resolve(root, name));
    collection[list] = notes.map((note) => byId.get(note.id) ?? note);
    await writeJson(resolve(root, name), collection[list]);
  }

  // The new papers: arXiv's metadata, seeded so that the merge does not ask again.
  const arxivFile = resolve(root, "data/meta/arxiv.json");
  const arxiv = await readJson(arxivFile).catch(() => ({ synced: today(), source: "arXiv API (export.arxiv.org), OAI-PMH fallback", papers: {} }));
  const unfetched = importable.paper.filter(({ record }) => !arxiv.papers[record.id]).map(({ record }) => record.id);
  const answer = unfetched.length ? await fetchArxivPapers(unfetched, { log }).catch((error) => ({ papers: {}, missing: unfetched, unreachable: error.message })) : { papers: {}, missing: [], unreachable: null };
  Object.assign(arxiv.papers, answer.papers);
  if (answer.missing.length) {
    plan.blocked.push(...importable.paper.filter(({ record }) => answer.missing.includes(record.id)).map(({ record }) => ({ id: record.id, kind: "paper", why: answer.unreachable ? `arXiv did not accept the connection (${answer.unreachable})` : "arXiv has no record of it" })));
    importable.paper = importable.paper.filter(({ record }) => !answer.missing.includes(record.id));
  }
  if (Object.keys(answer.papers).length) await writeJson(arxivFile, arxiv);

  // The citation counts the handoff brings along are the first count of a paper, until OpenAlex answers for it.
  const citationsFile = resolve(root, "data/meta/citations.json");
  const citations = await readJson(citationsFile).catch(() => ({ synced: today(), source: "OpenAlex", counts: {}, edges: [] }));
  let seeded = 0;
  for (const { record } of importable.paper) {
    const given = citationsOf.get(record.id);
    if (!given || record.id in (citations.counts ?? {})) continue;
    citations.counts[record.id] = given.citations;
    citations.handoff ??= { source: `${SCHEMA}${handoff.manifest?.generated ? ` generated ${handoff.manifest.generated}` : ""}`, counts: {} };
    citations.handoff.counts[record.id] = given.citations;
    seeded += 1;
  }
  if (seeded) await writeJson(citationsFile, citations, 0);

  // Papers first, so that a project's paper is in the collection when the project is checked.
  if (importable.paper.length) await mergeRecords({ collection, drafts: importable.paper.map(({ record }) => record), write: true, log });
  if (!importable.project.length) return { seeded };

  // The new projects: what GitHub says of each now (an archived repository is not merged).
  const headers = githubHeaders();
  const metadata = new Map();
  for (const { record } of importable.project) {
    try {
      const meta = await fetchProjectMeta(record.repo, headers);
      if (meta.archived) plan.blocked.push({ id: record.id, kind: "project", why: `${record.repo} is archived` });
      else metadata.set(record.id, meta);
    } catch (error) {
      plan.blocked.push({ id: record.id, kind: "project", why: `GitHub did not answer for ${record.repo}: ${error.message}` });
    }
  }
  importable.project = importable.project.filter(({ record }) => metadata.has(record.id));
  if (importable.project.length) {
    // The collection as it is now, with the papers just merged.
    const fresh = await openCollection(root);
    await mergeRecords({ collection: fresh, drafts: importable.project.map(({ record }) => record), write: true, projectMeta: (record) => ({ meta: metadata.get(record.id) }), log });
  }
  return { seeded };
}

// The README and the complete lists of the collection, as add-entry.mjs regenerates them after a
// change: the catalog is assembled from the collection's own data, whatever repository it is.
async function regenerate(root) {
  const [paperNotes, projectNotes, arxiv, citations, github] = await Promise.all(["data/papers.json", "data/projects.json", "data/meta/arxiv.json", "data/meta/citations.json", "data/meta/github.json"].map((name) => readJson(resolve(root, name))));
  const { assemble } = await import("../site/src/lib/assemble.js");
  const pages = renderPages(await readFile(resolve(root, "README.md"), "utf8"), assemble({ paperNotes, projectNotes, arxiv, citations, github }));
  for (const [name, content] of Object.entries(pages)) await writeFile(resolve(root, name), content);
  return Object.keys(pages);
}

// The command line. Throws on what stops it; the block at the end reports the message and exits.
export async function importMain(argv) {
  const options = parseArgs(argv, { value: ["--root", "--update"], flag: ["--write"] });
  const [dir, ...rest] = options._;
  if (!dir || rest.length || (options.update?.length ?? 0) > 1) throw new Error(USAGE);
  const update = (options.update?.[0] ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  const unknown = update.filter((field) => !COMPARED.includes(field));
  if (unknown.length) throw new Error(`--update takes fields among ${COMPARED.join(", ")}: not ${unknown.join(", ")}`);
  const handoff = await readHandoff(resolve(dir));
  const collection = await openCollection(options.root?.[0]);
  const plan = await planImport({ handoff, collection, update });
  printReport({ handoff, ...plan, update });
  if (!options.write) {
    console.log("\nNothing is written without --write. With it: the new records are merged (added = the day of the import, a project's name = its repository's), their metadata fetched from arXiv and GitHub, a new paper's citations seeded from the handoff where the collection has none, the README and the complete lists regenerated.");
    return plan;
  }
  console.log("");
  const known = plan.blocked.length;
  const { seeded } = await writeImport({ handoff, collection, plan });
  const pages = await regenerate(collection.root);
  console.log(`\nRegenerated ${pages.join(", ")}`);
  if (seeded) console.log(`Seeded the citation count of ${seeded} paper${seeded === 1 ? "" : "s"} from the handoff (data/meta/citations.json says so); the collection's own sync of citations replaces it.`);
  // What arXiv or GitHub would not vouch for, found while fetching.
  if (plan.blocked.length > known) {
    console.log("\nNot imported:");
    for (const { id, why } of plan.blocked.slice(known)) console.log(`  ${id}: ${why}`);
  }
  console.log(`\nNext, in ${collection.root}: npm run validate, npm test, npm run sync:citations, and the build of the site.`);
  return plan;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await importMain(process.argv.slice(2)).catch((error) => fail(error.message));
