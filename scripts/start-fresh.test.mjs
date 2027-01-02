import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { copyRepository, listFiles, run, runSuite, SCAFFOLD } from "./lib/testing.mjs";

const FRESH = "scripts/start-fresh.mjs";
const IDENTITY = ["--owner", "octo", "--repository", "awesome-widgets", "--site-name", "Awesome Widgets", "--author-name", "Octavia Cat", "--blog-tag", "widgets"];
// The tests that spawn copies of the repository themselves do not run inside a copy's suite.
const SPAWNING = ["start-fresh.test.mjs", "collection-states.test.mjs"];
// What these tests presume of the repository: that it still is the sample, with its identity and
// its records. A collection started from it has neither, and the tests wait, so that the
// collection's own quality gate is green from its first day.
const SITE = await readFile(join(SCAFFOLD, "site/src/lib/site.js"), "utf8");
const STILL_SAMPLE = { skip: /^export const REPOSITORY = "awesome-ade";$/m.test(SITE) ? false : "the repository has its own identity already: it was started from the sample" };
const projectsHeld = JSON.parse(await readFile(join(SCAFFOLD, "data/projects.json"), "utf8")).length;

// A collection of projects only: the first project of the sample with its metadata, no paper, and no post.
async function projectsOnly() {
  const copy = await copyRepository();
  const [project] = JSON.parse(await copy.read("data/projects.json"));
  const github = JSON.parse(await copy.read("data/meta/github.json"));
  await writeFile(copy.path("data/projects.json"), `${JSON.stringify([project], null, 1)}\n`);
  await writeFile(copy.path("data/papers.json"), "[]\n");
  await writeFile(copy.path("data/meta/github.json"), `${JSON.stringify({ ...github, repos: { [project.repo]: github.repos[project.repo] } }, null, 1)}\n`);
  await writeFile(copy.path("site/src/data/posts.js"), "export const blogPosts = [];\n");
  return copy;
}

test("a collection of projects only is emptied too, and its lists are made again", { skip: projectsHeld ? false : "the repository holds no project yet" }, async () => {
  const copy = await projectsOnly();
  try {
    const { code, stdout } = await run(process.execPath, [FRESH], { cwd: copy.dir });
    assert.equal(code, 0, stdout);
    assert.match(stdout, /Removed 0 papers with their metadata, 1 project with theirs, and 0 posts? with their figures\./);
    // Without any identity option the generated files follow the emptied collection, so npm test passes right after.
    assert.match(await copy.read("README.md"), /\*\*0 research papers · 0 open-source projects\*\*/);
    const { code: check } = await run(process.execPath, ["scripts/generate-readme.mjs", "--check"], { cwd: copy.dir });
    assert.equal(check, 0, "the lists on disk are what the generator writes");
    assert.deepEqual(JSON.parse(await copy.read("data/projects.json")), []);
    assert.deepEqual(Object.keys(JSON.parse(await copy.read("data/meta/github.json")).repos), []);
    assert.match(await copy.read("scripts/validate.test.mjs"), /^const FLOOR = \{ papers: 0, projects: 0 \};$/m);
  } finally {
    await copy.cleanup();
  }
});

test("with the identity options the sample's identity is replaced wherever the machinery carries it, and the emptied repository passes its suite", STILL_SAMPLE, async () => {
  const copy = await copyRepository();
  try {
    const first = await run(process.execPath, [FRESH, ...IDENTITY], { cwd: copy.dir });
    assert.equal(first.code, 0, first.stderr);
    const site = await copy.read("site/src/lib/site.js");
    assert.match(site, /^export const OWNER = "octo";$/m);
    assert.match(site, /^export const REPOSITORY = "awesome-widgets";$/m);
    assert.match(site, /^export const SITE_NAME = "Awesome Widgets";$/m);
    assert.match(site, /^export const AUTHOR_NAME = "Octavia Cat";$/m);
    // The author's address follows the owner unless one is given.
    assert.match(site, /^export const AUTHOR_URL = `https:\/\/\$\{OWNER\}\.github\.io`;$/m);
    assert.match(await copy.read("package.json"), /^  "name": "awesome-widgets",$/m);
    assert.match(await copy.read("site/package.json"), /^  "name": "awesome-widgets-site",$/m);
    assert.equal((await copy.read("site/package-lock.json")).split('"name": "awesome-widgets-site"').length - 1, 2);
    assert.match(await copy.read("LICENSE"), /^Copyright \(c\) 2026 Octavia Cat$/m);
    assert.match(await copy.read("assets/readme/README.md"), /`octo\.github\.io\/awesome-widgets`/);
    assert.deepEqual(JSON.parse(await copy.read("data/blog.json")).tags, ["widgets"]);
    // index.html carries a placeholder, not a name: the build fills it in.
    assert.equal((await copy.read("site/index.html")).split("%REPOSITORY%").length - 1, 2);
    // The generated files are made again with the new identity, so the suite passes as it is.
    assert.match(await copy.read(".github/ISSUE_TEMPLATE/config.yml"), /github\.com\/octo\/awesome-widgets\/blob\/main\/CONTRIBUTING\.md/);
    assert.match(await copy.read("README.md"), /https:\/\/octo\.github\.io\/awesome-widgets\/papers\//);
    for (const name of ["PAPERS.md", "PROJECTS.md", ".github/ISSUE_TEMPLATE/config.yml"]) assert.doesNotMatch(await copy.read(name), /awesome-ade/i, name);
    assert.deepEqual(JSON.parse(await copy.read("data/papers.json")), []);

    // The same options may be given again: the second run changes nothing.
    const files = ["site/src/lib/site.js", "package.json", "site/package-lock.json", "LICENSE", "README.md", ".github/ISSUE_TEMPLATE/config.yml", "data/blog.json"];
    const before = await Promise.all(files.map(copy.read));
    const again = await run(process.execPath, [FRESH, ...IDENTITY], { cwd: copy.dir });
    assert.equal(again.code, 0, again.stderr);
    assert.match(again.stdout, /The repository is empty already\./);
    assert.deepEqual(await Promise.all(files.map(copy.read)), before);

    const suite = await runSuite(copy.dir, { without: SPAWNING });
    assert.equal(suite.failed, 0, suite.output);
    assert.ok(suite.passed > 0, suite.output);
  } finally {
    await copy.cleanup();
  }
});

test("--author-url sets the author's address to the one given", STILL_SAMPLE, async () => {
  const copy = await copyRepository();
  try {
    const { code, stderr } = await run(process.execPath, [FRESH, ...IDENTITY, "--author-url", "https://octo.example"], { cwd: copy.dir });
    assert.equal(code, 0, stderr);
    assert.match(await copy.read("site/src/lib/site.js"), /^export const AUTHOR_URL = "https:\/\/octo\.example";$/m);
  } finally {
    await copy.cleanup();
  }
});

test("when an identity string is not found exactly once, the file and the line are named and nothing is written", STILL_SAMPLE, async () => {
  const copy = await copyRepository();
  try {
    // A site.js that no longer states its identity as plain strings.
    await writeFile(copy.path("site/src/lib/site.js"), (await copy.read("site/src/lib/site.js")).replace(/^export const REPOSITORY = .*$/m, "export const REPOSITORY = `awesome-${topic}`;"));
    const before = await copy.read("package.json");
    const first = await run(process.execPath, [FRESH, ...IDENTITY], { cwd: copy.dir });
    assert.equal(first.code, 1);
    assert.match(first.stderr, /^Error: site\/src\/lib\/site\.js does not define OWNER, REPOSITORY, SITE_NAME, and AUTHOR_NAME as plain strings; set them by hand$/m);
    assert.equal(await copy.read("package.json"), before, "nothing was written before the error");
    // A copyright line that is not there.
    await writeFile(copy.path("site/src/lib/site.js"), await readFile(join(SCAFFOLD, "site/src/lib/site.js"), "utf8"));
    await writeFile(copy.path("LICENSE"), "MIT License\n");
    const second = await run(process.execPath, [FRESH, ...IDENTITY], { cwd: copy.dir });
    assert.equal(second.code, 1);
    assert.match(second.stderr, /^Error: LICENSE: the copyright line is found nowhere, expected exactly once; change it by hand$/m);
    assert.equal(await copy.read("site/src/lib/site.js"), await readFile(join(SCAFFOLD, "site/src/lib/site.js"), "utf8"), "the earlier replacements were not written either");
  } finally {
    await copy.cleanup();
  }
});

// The sha256 of every file of the copy, by relative path: what the repository is, as bytes.
const NOT_PART = ["site/node_modules", "site/dist", ".git", ".work"];
async function snapshotOf(copy) {
  const out = {};
  for (const name of await listFiles(copy.dir, { skip: NOT_PART })) out[name] = createHash("sha256").update(await readFile(join(copy.dir, name))).digest("hex");
  return out;
}

test("before the clearing, every file the run rewrites or deletes is copied under .work/before-fresh/, and copying it back restores the repository", { skip: projectsHeld ? false : "the repository holds no record yet" }, async () => {
  const copy = await copyRepository();
  try {
    const before = await snapshotOf(copy);
    const first = await run(process.execPath, [FRESH], { cwd: copy.dir });
    assert.equal(first.code, 0, first.stderr);
    // One directory, named by the local clock; its location and how to restore are said.
    const root = join(copy.dir, ".work/before-fresh");
    const dirs = await readdir(root);
    assert.equal(dirs.length, 1);
    assert.match(dirs[0], /^\d{8}-\d{6}(-\d+)?$/);
    assert.ok(first.stdout.includes(`Backup: .work/before-fresh/${dirs[0]}/ (`), first.stdout);
    assert.match(first.stdout, /To restore: copy its files back into the repository as they are \(cp -R \.work\/before-fresh\/[^ ]+\. \.\), then run the quality gate again \(npm run validate, npm test, and the build of the site\)\./);
    // Every backed-up file is a file of the repository, byte for byte as it was; the data, the posts,
    // their figures, the two scripts, the lists, and the forms are all there.
    const backed = await listFiles(join(root, dirs[0]));
    const required = ["data/papers.json", "data/projects.json", "data/blog.json", "site/src/data/posts.js", "site/src/data/blogMarkdown.js", "scripts/generate-figures.mjs", "scripts/validate.test.mjs", "README.md", "PAPERS.md", "PROJECTS.md", ".github/ISSUE_TEMPLATE/config.yml", ".github/ISSUE_TEMPLATE/add-paper.yml"];
    for (const name of required) assert.ok(backed.includes(name), `not backed up: ${name}`);
    // Everything the repository held under the metadata, the posts, and the figures (a collection
    // without posts holds nothing under the last two).
    for (const name of ["data/meta/", "site/src/data/blog/", "site/public/blog/"]) {
      const files = Object.keys(before).filter((key) => key.startsWith(name));
      if (name === "data/meta/") assert.ok(files.length, `the repository holds nothing under ${name}`);
      for (const key of files) assert.ok(backed.includes(key), `not backed up: ${key}`);
    }
    for (const name of backed) {
      assert.ok(name in before, `${name} was not in the repository`);
      assert.equal(createHash("sha256").update(await readFile(join(root, dirs[0], name))).digest("hex"), before[name], `${name} was changed before it was copied`);
    }
    // What was rewritten differs now (a record file that held records), and what was deleted is gone.
    const now = await snapshotOf(copy);
    assert.ok(["data/papers.json", "data/projects.json"].some((name) => now[name] !== before[name]), "the records should be gone");
    for (const name of backed.filter((key) => key.endsWith(".md") && key.startsWith("site/src/data/blog/"))) assert.equal(now[name], undefined, `${name} should be gone`);
    // A second run finds the repository empty and makes no backup.
    const again = await run(process.execPath, [FRESH], { cwd: copy.dir });
    assert.equal(again.code, 0, again.stderr);
    assert.deepEqual(await readdir(root), dirs);
    assert.ok(!again.stdout.includes("Backup:"));
    // The restore drill: the backup copied back as it is makes the repository what it was, and it passes.
    await cp(join(root, dirs[0]), copy.dir, { recursive: true });
    assert.deepEqual(await snapshotOf(copy), before);
    const validate = await run(process.execPath, ["scripts/validate.mjs"], { cwd: copy.dir });
    assert.equal(validate.code, 0, validate.stdout + validate.stderr);
    assert.match(validate.stdout, /The collection is consistent\./);
    const suite = await runSuite(copy.dir, { without: SPAWNING });
    assert.equal(suite.failed, 0, suite.output);
    // The tests that wait for a side the repository never had (a collection of projects only) skip
    // with their reason; nothing else does.
    assert.deepEqual(suite.skippedBecause.filter((reason) => !/has no paper or no project yet|has no post of each kind yet/.test(reason)), [], suite.output);
  } finally {
    await copy.cleanup();
  }
});

test("with an identity, the files that carry it are backed up too, before they are rewritten", STILL_SAMPLE, async () => {
  const copy = await copyRepository();
  try {
    const before = await snapshotOf(copy);
    const { code, stderr } = await run(process.execPath, [FRESH, ...IDENTITY], { cwd: copy.dir });
    assert.equal(code, 0, stderr);
    const [dir] = await readdir(join(copy.dir, ".work/before-fresh"));
    for (const name of ["site/src/lib/site.js", "package.json", "site/package.json", "site/package-lock.json", "LICENSE", "assets/readme/README.md"]) {
      assert.equal(createHash("sha256").update(await readFile(join(copy.dir, ".work/before-fresh", dir, name))).digest("hex"), before[name], name);
    }
  } finally {
    await copy.cleanup();
  }
});
