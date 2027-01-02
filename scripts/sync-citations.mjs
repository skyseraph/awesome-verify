// Refreshes data/meta/citations.json: citation counts and the citations among the collection's
// papers, from OpenAlex. A paper OpenAlex does not answer for right now (a 404, a 400 for an id it
// will not take) keeps the count and the edges it had: a lookup that fails must not read as zero
// citations. A count that came from a handoff (import-records.mjs) is replaced by OpenAlex's own
// once OpenAlex answers for the paper.
// Usage: [OPENALEX_API_KEY=…] node scripts/sync-citations.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fetchCitations } from "./lib/openalex.mjs";

const target = new URL("../data/meta/citations.json", import.meta.url);
const notes = JSON.parse(await readFile(new URL("../data/papers.json", import.meta.url), "utf8"));
const ids = [...new Set(notes.map((note) => note.id))].sort();
// The titles, for the papers that only a title search finds on OpenAlex.
const arxiv = JSON.parse(await readFile(new URL("../data/meta/arxiv.json", import.meta.url), "utf8"));
const titles = Object.fromEntries(Object.values(arxiv.papers ?? {}).map((paper) => [paper.id, paper.title]));
let previous = { counts: {}, edges: [] };
try {
  previous = JSON.parse(await readFile(target, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const { counts, edges, found, unfound } = await fetchCitations(ids, { log: console.log, titles });
const deduplicated = [...new Map(edges.map((edge) => [`${edge.source}>${edge.target}`, edge])).values()];
// What the papers OpenAlex did not answer for had: their count, and the edges that touch them.
const unanswered = new Set(unfound.map(({ id }) => id));
const keptCounts = Object.fromEntries(Object.entries(previous.counts ?? {}).filter(([id]) => unanswered.has(id) && ids.includes(id)));
const keptEdges = (previous.edges ?? []).filter((edge) => unanswered.has(edge.source) || unanswered.has(edge.target));
const mergedEdges = [...new Map([...deduplicated, ...keptEdges].map((edge) => [`${edge.source}>${edge.target}`, edge])).values()];
const mergedCounts = { ...keptCounts, ...counts };
// The counts a handoff brought along are OpenAlex's own from the moment OpenAlex answers for the paper.
const handoff = previous.handoff && { ...previous.handoff, counts: Object.fromEntries(Object.entries(previous.handoff.counts ?? {}).filter(([id]) => !(id in counts))) };
await writeFile(target, `${JSON.stringify({ synced: new Date().toISOString().slice(0, 10), source: "OpenAlex", counts: mergedCounts, edges: mergedEdges, ...(handoff && Object.keys(handoff.counts).length ? { handoff } : {}) }, null, 0)}\n`);
console.log(`Wrote ${Object.keys(mergedCounts).length} citation counts (${found}/${ids.length} papers found${unanswered.size ? `, the previous count of ${Object.keys(keptCounts).length} kept` : ""}) and ${mergedEdges.length} citation edges.`);
for (const { id, why } of unfound) console.log(`  ${id}: ${why}`);
