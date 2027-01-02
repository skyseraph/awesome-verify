// Refreshes data/meta/github.json for the repositories listed in data/projects.json.
// Usage: [GITHUB_TOKEN=…] node scripts/sync-projects.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fetchProjectMeta, githubHeaders, githubToken } from "./lib/github.mjs";
import { sleep } from "./lib/http.mjs";

const target = new URL("../data/meta/github.json", import.meta.url);
const notes = JSON.parse(await readFile(new URL("../data/projects.json", import.meta.url), "utf8"));
const repos = [...new Set(notes.map((note) => note.repo))];
let previous = { repos: {} };
try {
  previous = JSON.parse(await readFile(target, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const { from } = githubToken();
console.log(`Fetching ${repos.length} repositories from GitHub · token from ${from}${from === "none" ? " (60 requests per hour, two for each repository)" : ""}…`);
const headers = githubHeaders();
const merged = {};
for (const repo of repos) {
  try {
    merged[repo] = await fetchProjectMeta(repo, headers);
    await sleep(250);
  } catch (error) {
    // A repository that could not be reached right now keeps its metadata from the previous sync.
    if (previous.repos[repo]) {
      merged[repo] = previous.repos[repo];
      console.log(`${repo}: ${error.message}; kept previous metadata`);
    } else {
      console.log(`${repo}: ${error.message}`);
    }
    // A spent rate limit that will not reset within the wait ends the run: the rest keeps what it had.
    if (error.rateLimited || error.unreachable) {
      console.log(`Stopping here: ${error.message}`);
      for (const rest of repos.slice(repos.indexOf(repo) + 1)) if (previous.repos[rest]) merged[rest] = previous.repos[rest];
      break;
    }
  }
}
await writeFile(target, `${JSON.stringify({ synced: new Date().toISOString().slice(0, 10), source: "GitHub REST API", repos: merged }, null, 1)}\n`);
console.log(`Wrote ${Object.keys(merged).length} repositories.`);
