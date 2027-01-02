// Loads the data files for Node scripts and tests, where Vite's JSON imports are not available.
import { readFile } from "node:fs/promises";

const read = async (name) => JSON.parse(await readFile(new URL(`../../data/${name}`, import.meta.url), "utf8"));

// The same catalog the site builds (see site/src/data/index.js).
export async function loadCatalog() {
  const [paperNotes, projectNotes, arxiv, citations, github] = await Promise.all([
    read("papers.json"), read("projects.json"), read("meta/arxiv.json"), read("meta/citations.json"), read("meta/github.json"),
  ]);
  const { assemble } = await import("../../site/src/lib/assemble.js");
  return assemble({ paperNotes, projectNotes, arxiv, citations, github });
}
