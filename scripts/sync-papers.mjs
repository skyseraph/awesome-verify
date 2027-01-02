// Refreshes data/meta/arxiv.json from the arXiv ids listed in data/papers.json.
// Usage: node scripts/sync-papers.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fetchArxivPapers } from "./lib/arxiv.mjs";

const target = new URL("../data/meta/arxiv.json", import.meta.url);
const notes = JSON.parse(await readFile(new URL("../data/papers.json", import.meta.url), "utf8"));
const ids = [...new Set(notes.map((note) => note.id))].sort();
let previous = { papers: {} };
try {
  previous = JSON.parse(await readFile(target, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

console.log(`Fetching ${ids.length} papers from arXiv…`);
const { papers, missing } = await fetchArxivPapers(ids, { log: console.log });
// A paper arXiv could not be reached right now keeps its metadata from the previous sync.
const merged = Object.fromEntries(ids.filter((id) => papers[id] || previous.papers[id]).map((id) => [id, papers[id] ?? previous.papers[id]]));
await writeFile(target, `${JSON.stringify({ synced: new Date().toISOString().slice(0, 10), source: "arXiv API (export.arxiv.org), OAI-PMH fallback", papers: merged }, null, 1)}\n`);
console.log(`Wrote ${Object.keys(merged).length} papers${missing.length ? `; missing: ${missing.join(", ")}` : ""}.`);
