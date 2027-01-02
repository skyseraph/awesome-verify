// Helpers of the tests that run a copy of the repository in a child process: a state of the
// collection, a command of its own, or a request to a local server. Zero dependencies.
import { execFile } from "node:child_process";
import { access, cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { mock } from "node:test";
import { ORGANIZING } from "../../site/src/lib/taxonomy.js";

const execute = promisify(execFile);
export const SCAFFOLD = fileURLToPath(new URL("../../", import.meta.url));
// What a copy of the repository leaves out: the dependencies of the site (linked into the copy when
// they are installed, so that a build can run there), what they build, and the scratch of a run.
const SKIP = /^(site\/(node_modules|dist)|\.git|\.work|inner)(\/|$)/;

// A scratch copy of the repository under the system's temporary directory: every file but the
// skipped ones, with the site's dependencies linked in when they are installed. `canBuild` says
// whether a build of the site can run there.
export async function copyRepository() {
  const dir = await mkdtemp(join(tmpdir(), "awesome-copy-"));
  await cp(SCAFFOLD, dir, { recursive: true, filter: (source) => !SKIP.test(source.slice(SCAFFOLD.length)) });
  const canBuild = await access(join(SCAFFOLD, "site/node_modules")).then(() => true, () => false);
  if (canBuild) await symlink(join(SCAFFOLD, "site/node_modules"), join(dir, "site/node_modules"), "dir");
  return {
    dir,
    canBuild,
    path: (name) => join(dir, name),
    read: (name) => readFile(join(dir, name), "utf8"),
    cleanup: () => rm(dir, { recursive: true, force: true }),
  };
}

// Every file under a directory, by its path relative to it, skipping the directories named in
// `skip` (relative paths, such as "site/node_modules").
export async function listFiles(dir, { skip = [] } = {}) {
  const out = [];
  const walk = async (relative) => {
    for (const entry of await readdir(relative ? join(dir, relative) : dir, { withFileTypes: true })) {
      const name = relative ? `${relative}/${entry.name}` : entry.name;
      if (skip.includes(name)) continue;
      if (entry.isDirectory()) await walk(name);
      else if (entry.isFile()) out.push(name);
    }
  };
  await walk("");
  return out.sort();
}

// A command as a child process: its exit code and what it wrote, whether or not it succeeded.
export async function run(command, args, { cwd, env } = {}) {
  // A child of a test is no test of the runner: without this, node --test in a child refuses to run.
  const childEnv = { ...process.env, ...env };
  delete childEnv.NODE_TEST_CONTEXT;
  return execute(command, args, { cwd, env: childEnv, maxBuffer: 64 * 1024 * 1024 }).then(
    ({ stdout, stderr }) => ({ code: 0, stdout, stderr }),
    (error) => ({ code: typeof error.code === "number" ? error.code : 1, stdout: error.stdout ?? "", stderr: error.stderr ?? "" }),
  );
}

// `node --test` on the test files of a copy of the repository, all but those whose name is in
// `without`: a test that spawns the suite itself must not run inside the suite it spawns.
export async function runSuite(dir, { without = [] } = {}) {
  const files = (await readdir(join(dir, "scripts"))).filter((name) => name.endsWith(".test.mjs") && !without.includes(name)).sort().map((name) => join("scripts", name));
  const { code, stdout, stderr } = await run(process.execPath, ["--test", "--test-reporter=tap", ...files], { cwd: dir });
  const count = (label) => Number(new RegExp(`^# ${label} (\\d+)$`, "m").exec(stdout)?.[1] ?? NaN);
  // Every skipped test, with the reason it gives.
  const skippedBecause = [...stdout.matchAll(/^ok \d+ - .*? # SKIP (.*)$/gm)].map(([, reason]) => reason.trim());
  return { code, passed: count("pass"), failed: count("fail"), skipped: count("skipped"), skippedBecause, output: `${stdout}${stderr}` };
}

// A local HTTP server for a test: `url` is where it listens, `hits` counts the requests by path,
// and `answer(req, res, path, count)` decides each one. Closed with `close()`, which also ends
// the requests still hanging.
export async function localServer(answer) {
  const hits = {};
  const server = createServer((req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    hits[path] = (hits[path] ?? 0) + 1;
    answer(req, res, path, hits[path]);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    hits,
    close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }),
  };
}

// A port nothing listens on, for a refused connection: a port that was just released. Not 1, 7,
// or 9: fetch refuses to connect to those itself.
export async function closedPort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

// The waits between requests are skipped: the timer is mocked, and every round lets the pending
// requests settle before the clock is moved past the next wait.
export async function withoutWaiting(promise) {
  let settled = false;
  const watched = promise.then((value) => { settled = true; return value; }, (error) => { settled = true; throw error; });
  for (let round = 0; !settled && round < 100; round += 1) {
    await new Promise((resolve) => setImmediate(resolve));
    mock.timers.tick(2_000);
  }
  return watched;
}

// A collection of another topic, as three files make one: a taxonomy with a conditional dimension,
// a validator that requires the repository's organizing dimension and allows 500 characters, and the
// data files. The drafts are checked by its rules, never to the sample's.
// The organizing dimension is the repository's (site/src/lib/taxonomy.js), as the README groups by it.
const TAXONOMY = `
const organizing = ${JSON.stringify(ORGANIZING)};
const option = (value, labelZh) => ({ value, labelZh, description: "d", descriptionZh: "d" });
const dimension = (id, items, onlyWhen) => ({ id, label: id, labelZh: id, help: { summary: "s", summaryZh: "z", items }, options: items.map(({ value }) => ({ value })), ...(onlyWhen ? { onlyWhen } : {}) });
export const paperDimensions = [
  dimension(organizing, [option("Design", "设计"), option("Code", "编码")]),
  dimension("upstream", [option("Yes", "是")], { dimension: organizing, values: ["Design"] }),
];
export const projectDimensions = [dimension(organizing, [option("Design", "设计"), option("Code", "编码")])];
export const projectMetaDimensions = [];
export const starBuckets = [];
export const LICENSE_LABELS = {};
`;
const VALIDATOR = `const organizing = ${JSON.stringify(ORGANIZING)};
export { facetProblems } from ${JSON.stringify(new URL("../validate.mjs", import.meta.url).href)};
export const SUMMARY_LIMIT = 500;
export const REQUIRED_DIMENSIONS = { paper: [organizing], project: [organizing] };
`;

export async function makeRuleCollection({ validator = VALIDATOR } = {}) {
  const dir = await mkdtemp(join(tmpdir(), "awesome-rules-"));
  await mkdir(join(dir, "data/meta"), { recursive: true });
  await mkdir(join(dir, "scripts"), { recursive: true });
  const write = (name, content) => writeFile(join(dir, name), typeof content === "string" ? content : `${JSON.stringify(content, null, 1)}\n`);
  await write("data/taxonomy.js", TAXONOMY);
  await write("data/papers.json", [{ id: "2401.00001", nickname: "", added: "2026-01-01", summary: "A paper already in.", summaryZh: "已在合集里的一篇论文。", facets: { [ORGANIZING]: ["Code"] } }]);
  await write("data/projects.json", [{ id: "taken", repo: "someone/taken", name: "taken", added: "2026-01-01", summary: "Taken.", summaryZh: "已被占用。", facets: { [ORGANIZING]: ["Code"] } }]);
  // The metadata of the entries, as the sync writes it: a merge orders the whole list by it.
  await write("data/meta/arxiv.json", { synced: "2026-01-01", source: "test", papers: { "2401.00001": { title: "A paper already in.", abstract: "a", authors: ["An Author"], published: "2025-06-01", updated: "2025-06-01", comment: "", journalRef: "", categories: ["cs.SE"] } } });
  await write("data/meta/github.json", { synced: "2026-01-01", source: "test", repos: { "someone/taken": { description: "Taken.", stars: 5, forks: 0, language: null, license: null, topics: [], created: "2025-01-01", pushed: "2025-06-01", homepage: null, archived: false, release: null } } });
  await write("data/meta/citations.json", { synced: "2026-01-01", source: "test", counts: {}, edges: [] }, 0);
  if (validator) await write("scripts/validate.mjs", validator);
  return { dir, cleanup: () => rm(dir, { recursive: true, force: true }) };
}
