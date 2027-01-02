import test from "node:test";
import assert from "node:assert/strict";
import { access, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { copyRepository, run, runSuite, SCAFFOLD } from "./lib/testing.mjs";
import { readFile } from "node:fs/promises";

// The states a collection goes through when it is started from this repository: emptied, then papers
// only, then projects only. Each is a copy of the repository with its data files rewritten, on
// which the suite runs and, when the site's dependencies are installed, the site is built. The
// tests that spawn copies themselves, and those that need no collection, are left out of the
// nested run: they would spawn copies of the copy, and they say nothing about the state.
const WITHOUT = ["collection-states.test.mjs", "start-fresh.test.mjs", "http.test.mjs", "import-records.test.mjs"];
const SIZE = 3;
// The one-sided states are made of the records the repository holds: right after npm run fresh it
// holds none, and the two tests wait, as the tests that break a real entry do.
const held = async (name) => JSON.parse(await readFile(join(SCAFFOLD, name), "utf8")).length;
const papersHeld = await held("data/papers.json");
const projectsHeld = await held("data/projects.json");
// The tests that wait for a missing side of the collection name it in their reason, and that is
// what a skip in an emptied repository must say.
const WAITING = /has no paper or no project yet|has no post of each kind yet/;

const readJson = async (copy, name) => JSON.parse(await copy.read(name));
const writeJson = (copy, name, value, indent = 1) => writeFile(copy.path(name), `${JSON.stringify(value, null, indent)}\n`);

// The sample's records, as the files hold them, to put a one-sided selection back after the clearing.
async function sample(copy) {
  const [papers, projects, arxiv, github, citations] = await Promise.all(["data/papers.json", "data/projects.json", "data/meta/arxiv.json", "data/meta/github.json", "data/meta/citations.json"].map((name) => readJson(copy, name)));
  return { papers, projects, arxiv, github, citations };
}

async function emptied() {
  const copy = await copyRepository();
  const data = await sample(copy);
  const { code, stdout } = await run(process.execPath, ["scripts/start-fresh.mjs"], { cwd: copy.dir });
  assert.equal(code, 0, stdout);
  return { copy, data };
}

async function readme(copy) {
  const { code, stdout } = await run(process.execPath, ["scripts/generate-readme.mjs"], { cwd: copy.dir });
  assert.equal(code, 0, stdout);
}

// What a state must hold to: the suite passes, the tests that wait for a side of the collection skip
// with their reason (how many test files wait is read from the repository's own tests), the checks
// that read the disk agree, and the site builds where its dependencies are installed. Returns the
// number of pages the build wrote, or null where no build could run.
async function expectGreen(copy) {
  const suite = await runSuite(copy.dir, { without: WITHOUT });
  assert.equal(suite.failed, 0, suite.output);
  assert.ok(suite.passed > 0, suite.output);
  const waiting = (await Promise.all((await readdir(join(copy.dir, "scripts"))).filter((name) => name.endsWith(".test.mjs") && !WITHOUT.includes(name)).map((name) => readFile(join(copy.dir, "scripts", name), "utf8")))).filter((text) => WAITING.test(text)).length;
  assert.ok(suite.skipped >= waiting, `${suite.skipped} skipped, ${waiting} test files wait for a side`);
  assert.deepEqual(suite.skippedBecause.filter((reason) => !WAITING.test(reason)), [], "a skip without a reason of its own");
  for (const [name, ...flags] of [["validate.mjs"], ["generate-readme.mjs", "--check"], ["generate-figures.mjs", "--check"], ["generate-themes.mjs", "--check"], ["generate-forms.mjs", "--check"]]) {
    const { code, stdout, stderr } = await run(process.execPath, [join("scripts", name), ...flags], { cwd: copy.dir });
    assert.equal(code, 0, `${name} ${flags}: ${stdout}${stderr}`);
  }
  const pages = await build(copy);
  return pages;
}

async function build(copy) {
  if (!copy.canBuild) return null;
  const { code, stdout, stderr } = await run("npm", ["run", "build"], { cwd: join(copy.dir, "site") });
  assert.equal(code, 0, `${stdout}${stderr}`);
  return (await readdir(join(copy.dir, "site/dist"), { recursive: true })).filter((name) => name.endsWith("index.html")).length;
}

test("the emptied repository passes its suite and builds", async () => {
  const { copy } = await emptied();
  try {
    // The generators ran inside start-fresh.mjs: no readme() here. Home, two lists, three graphs; the
    // 404 page beside them. The pages are counted only where the build could run.
    const pages = await expectGreen(copy);
    if (pages !== null) {
      assert.equal(pages, 6);
      assert.ok(await access(copy.path("site/dist/404.html")).then(() => true, () => false));
    }
  } finally {
    await copy.cleanup();
  }
});

test("with papers and no project, the repository passes its suite and builds", { skip: papersHeld ? false : "the repository holds no paper yet" }, async () => {
  const { copy, data } = await emptied();
  try {
    const papers = data.papers.slice(0, SIZE);
    const ids = new Set(papers.map(({ id }) => id));
    await writeJson(copy, "data/papers.json", papers);
    await writeJson(copy, "data/meta/arxiv.json", { ...data.arxiv, papers: Object.fromEntries(Object.entries(data.arxiv.papers).filter(([id]) => ids.has(id))) });
    await writeJson(copy, "data/meta/citations.json", { ...data.citations, counts: Object.fromEntries(Object.entries(data.citations.counts).filter(([id]) => ids.has(id))), edges: data.citations.edges.filter(({ source, target }) => ids.has(source) && ids.has(target)) }, 0);
    await readme(copy);
    const pages = await expectGreen(copy);
    if (pages !== null) {
      assert.equal(pages, 6 + SIZE);
      for (const { id } of papers) await access(copy.path(`site/dist/papers/${id}/index.html`));
    }
  } finally {
    await copy.cleanup();
  }
});

test("with projects and no paper, the repository passes its suite and builds", { skip: projectsHeld ? false : "the repository holds no project yet" }, async () => {
  const { copy, data } = await emptied();
  try {
    const projects = data.projects.slice(0, SIZE);
    const repos = new Set(projects.map(({ repo }) => repo));
    await writeJson(copy, "data/projects.json", projects);
    await writeJson(copy, "data/meta/github.json", { ...data.github, repos: Object.fromEntries(Object.entries(data.github.repos).filter(([repo]) => repos.has(repo))) });
    await readme(copy);
    const pages = await expectGreen(copy);
    if (pages !== null) {
      assert.equal(pages, 6 + SIZE);
      for (const { id } of projects) await access(copy.path(`site/dist/projects/${id}/index.html`));
    }
  } finally {
    await copy.cleanup();
  }
});
