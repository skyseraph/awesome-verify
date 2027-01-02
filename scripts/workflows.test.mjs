import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
// The two workflows that commit the generated lists.
for (const name of ["refresh.yml", "intake.yml"]) {
  test(`${name} commits the lists with a quoted pattern and -A, so that a dropped part is removed too`, async () => {
    const text = await readFile(new URL(`../.github/workflows/${name}`, import.meta.url), "utf8");
    const lines = text.split("\n").filter((line) => /^\s*git add /.test(line));
    assert.deepEqual(lines.map((line) => line.trim()), ["git add -A -- README.md data 'PAPERS*.md' 'PROJECTS*.md'"]);
    // Unquoted, the shell would expand the pattern and leave out a file the generator has just
    // deleted: the old part would stay in the repository and fail every later commit with no change.
  });

  test(`${name} lets the synchronization use a token with a higher limit, and falls back to the default one`, async () => {
    const text = await readFile(new URL(`../.github/workflows/${name}`, import.meta.url), "utf8");
    assert.match(text, /GITHUB_TOKEN: \$\{\{ secrets\.SYNC_GITHUB_TOKEN \|\| github\.token \}\}/);
    // The repository's own token allows 1,000 requests an hour and the sync asks two per project:
    // without the optional secret, a collection past 500 projects keeps its second half unsynced.
    assert.match(text, /1,000 requests an hour/);
  });
}
