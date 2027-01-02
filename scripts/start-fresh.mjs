// Empties this repository for a new topic: the curated records and their metadata go, and so do
// the posts, their snapshots, and their figures. What stays is the machinery — the taxonomy, the
// interface texts, the README prose, the workflows — which is rewritten by hand for the new topic;
// the last lines name those files.
// With the identity options (--owner, --repository, --site-name, --author-name, and optionally
// --author-url and --blog-tag) the sample's identity is replaced first, in every file of the
// machinery that carries it. Each replacement must hit exactly once: where it hits nowhere or more
// than once, the file and the lines are named, nothing is written, and the script exits with 1.
// Whether or not an identity was given, the README, the complete lists, and the issue forms are
// generated once the repository is emptied, so that it passes npm test as it is. The same options
// may be given again; the result is the same. The repository passes its checks before and after:
// the tests that compared the collection with its old size no longer do. Run it once, at the start.
// Nothing is lost silently: before the first write, every file this run rewrites or deletes is
// copied to .work/before-fresh/<YYYYMMDD-HHMMSS>/ under its own relative path, and the last lines
// say where that is and how to put it back. An empty repository makes no backup.
// Usage: node scripts/start-fresh.mjs [--owner <user>] [--repository <name>] [--site-name <name>] [--author-name <name>] [--author-url <url>] [--blog-tag <tag>]
import { execFile } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { parseArgs } from "./lib/cli.mjs";

const run = promisify(execFile);
const USAGE = "Usage: node scripts/start-fresh.mjs [--owner <user>] [--repository <name>] [--site-name <name>] [--author-name <name>] [--author-url <url>] [--blog-tag <tag>]";
const IDENTITY = { owner: "--owner", repository: "--repository", siteName: "--site-name", authorName: "--author-name", authorUrl: "--author-url", blogTag: "--blog-tag" };
// The theme, which no script can write: named at the end, for the hand that rewrites it.
const BY_HAND = [
  ["data/taxonomy.js", "the dimensions and their options"],
  ["scripts/validate.mjs", "REQUIRED_DIMENSIONS, when the taxonomy's required dimensions differ"],
  ["site/src/i18n.js", "every interface text, the page titles and descriptions"],
  ["site/index.html", "the <title> and the description"],
  ["site/src/lib/staticPages.js", "what the two lists are about, in their descriptions and CARD_ALT"],
  ["scripts/generate-readme.mjs", "the two \"Grouped by …\" sentences"],
  ["scripts/lib/forms.mjs", "the forms' names, descriptions, and examples"],
  ["scripts/generate-figures.mjs", "EXAMPLE (the paper the facet figure shows) and the figures"],
  ["scripts/export-posts.mjs", "CATEGORIES and OTHER_TAGS, the blog's own"],
  ["README.md, CONTRIBUTING.md", "the prose outside the GENERATED markers"],
  ["assets/readme/*.svg, site/public/og-image.png", "the artwork"],
  ["site/src/data/posts.js and site/src/data/blog/", "the posts, when there are any"],
];

const root = new URL("../", import.meta.url);
const text = (name) => readFile(new URL(name, root), "utf8");
const write = (name, content) => writeFile(new URL(name, root), content);
const writeJson = (name, value, indent = 1) => write(name, `${JSON.stringify(value, null, indent)}\n`);
const remove = (name) => rm(new URL(name, root));

// The identity on the command line, or null when no identity option was given. The four names go
// together; a value is checked before anything is touched.
export function parseIdentity(argv) {
  const options = parseArgs(argv, { value: Object.values(IDENTITY) });
  if (options._.length) throw new Error(USAGE);
  const identity = {};
  for (const [key, flag] of Object.entries(IDENTITY)) {
    if ((options[flag.slice(2)]?.length ?? 0) > 1) throw new Error(`${flag} is given more than once`);
    identity[key] = options[flag.slice(2)]?.[0];
  }
  if (Object.values(identity).every((value) => value === undefined)) return null;
  for (const key of ["owner", "repository", "siteName", "authorName"]) {
    if (!identity[key]) throw new Error(`--owner, --repository, --site-name and --author-name go together\n${USAGE}`);
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(identity.owner)) throw new Error(`--owner must be a GitHub user or organization name (letters, digits, hyphens): ${identity.owner}`);
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(identity.repository)) throw new Error(`--repository must be a repository name (letters, digits, dots, underscores, hyphens): ${identity.repository}`);
  for (const key of ["siteName", "authorName", "blogTag"]) {
    if (identity[key] !== undefined && (!identity[key].trim() || /["\\\n]/.test(identity[key]))) throw new Error(`${IDENTITY[key]} must be text without quotes, backslashes, or line breaks`);
  }
  if (identity.authorUrl !== undefined && !/^https:\/\/\S+$/.test(identity.authorUrl)) throw new Error(`--author-url must be an HTTPS address: ${identity.authorUrl}`);
  return identity;
}

// The identity as site.js states it: what the other files carry.
async function currentIdentity() {
  const site = await text("site/src/lib/site.js");
  const value = (name) => new RegExp(`^export const ${name} = "([^"]*)";$`, "m").exec(site)?.[1];
  const current = { owner: value("OWNER"), repository: value("REPOSITORY"), siteName: value("SITE_NAME"), authorName: value("AUTHOR_NAME") };
  if (Object.values(current).some((found) => found === undefined)) throw new Error("site/src/lib/site.js does not define OWNER, REPOSITORY, SITE_NAME, and AUTHOR_NAME as plain strings; set them by hand");
  return current;
}

const lineOf = (body, index) => body.slice(0, index).split("\n").length;
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Replaces the sample's identity with the one given, in every file of the machinery that carries
// it. planIdentity reads the files and changes them in memory, and hits nothing: every replacement
// must hit exactly `expected` times, or the file and the lines are named and nothing is written.
// The files are written by replaceIdentity, which main calls after the backup.
export async function planIdentity(identity) {
  const current = await currentIdentity();
  const literal = (value) => JSON.stringify(value);
  const edits = new Map();
  const read = async (name) => edits.get(name) ?? (edits.set(name, await text(name)), edits.get(name));
  const replace = async (name, pattern, replacement, what, expected = 1) => {
    const body = await read(name);
    const hits = [...body.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))];
    if (hits.length !== expected) {
      const where = hits.length ? `at line${hits.length === 1 ? "" : "s"} ${hits.map((match) => lineOf(body, match.index)).join(", ")}` : "nowhere";
      throw new Error(`${name}: ${what} is found ${where}, expected ${expected === 1 ? "exactly once" : expected === 2 ? "twice" : `${expected} times`}; change it by hand`);
    }
    let edited = body;
    for (const match of hits.reverse()) edited = `${edited.slice(0, match.index)}${replacement(match)}${edited.slice(match.index + match[0].length)}`;
    edits.set(name, edited);
  };
  const inSite = (name, key) => replace("site/src/lib/site.js", new RegExp(`^(export const ${name} = ")[^"]*(";)$`, "gm"), (match) => `${match[1]}${identity[key]}${match[2]}`, name);

  await inSite("OWNER", "owner");
  await inSite("REPOSITORY", "repository");
  await inSite("SITE_NAME", "siteName");
  await inSite("AUTHOR_NAME", "authorName");
  // Without --author-url the address keeps following OWNER, as site.js has it.
  if (identity.authorUrl) await replace("site/src/lib/site.js", /^(export const AUTHOR_URL = ).*;$/m, (match) => `${match[1]}${literal(identity.authorUrl)};`, "AUTHOR_URL");

  // npm's names; the website's package carries the repository's name with -site.
  await replace("package.json", /^  "name": "[^"]*",$/m, () => `  "name": ${literal(identity.repository)},`, "the package name");
  await replace("site/package.json", /^  "name": "[^"]*",$/m, () => `  "name": ${literal(`${identity.repository}-site`)},`, "the package name");
  await replace("site/package-lock.json", /("name": )"[^"]*"/g, (match) => `${match[1]}${literal(`${identity.repository}-site`)}`, "the package name", 2);
  // The author fields, where the package has them: the owner and repository inside change.
  const pkg = JSON.parse(edits.get("package.json"));
  for (const [key, value] of Object.entries(pkg)) {
    if (!["author", "homepage", "repository", "bugs"].includes(key)) continue;
    const before = typeof value === "string" ? value : value?.url;
    if (typeof before !== "string") continue;
    const after = before.split(current.repository).join(identity.repository).split(current.owner).join(identity.owner);
    if (after !== before) await replace("package.json", new RegExp(`("${typeof value === "string" ? key : "url"}": )${escapeRe(literal(before))}`), (match) => `${match[1]}${literal(after)}`, `"${key}"`);
  }

  await replace("LICENSE", /^(Copyright \(c\) \d{4} ).*$/m, (match) => `${match[1]}${identity.authorName}`, "the copyright line");
    await replace("assets/readme/README.md", new RegExp(escapeRe(`${current.owner}.github.io/${current.repository}`)), () => `${identity.owner}.github.io/${identity.repository}`, "the site's address");

  return { current, edits };
}

export async function replaceIdentity(identity) {
  const { edits } = await planIdentity(identity);
  for (const [name, content] of edits) await write(name, content);
}

// The repository is empty when it has no record and no post.
async function isEmpty() {
  const papers = JSON.parse(await text("data/papers.json"));
  const projects = JSON.parse(await text("data/projects.json"));
  const posts = (await text("site/src/data/posts.js")).match(/\bid: "/g)?.length ?? 0;
  return { papers, projects, posts, empty: !papers.length && !projects.length && !posts };
}

// What the clearing rewrites or deletes by name, besides the posts' Markdown and the figures.
const CLEARED = [
  "data/papers.json", "data/projects.json", "data/blog.json",
  "site/src/data/posts.js", "site/src/data/blogMarkdown.js",
  "scripts/generate-figures.mjs", "scripts/validate.test.mjs",
];
const exists = async (name) => stat(new URL(name, root)).then(() => true, () => false);
const under = async (dir) => (await exists(dir)) ? (await readdir(new URL(dir, root))).map((name) => `${dir}${name}`) : [];
// What the README generator writes: the README, and each list as a whole or as an index with the
// parts of a year.
const LIST = /^(README|PAPERS|PROJECTS)(-\d{4}(?:-\d+)?)?\.md$/;

// Every file this run rewrites or deletes: the data and the posts when the repository is emptied,
// the lists and the forms the generators make again, and with an identity the files that carry it.
// An empty repository without an identity gives nothing: there is nothing to lose.
export async function filesTouched({ empty, identityEdits = new Map() }) {
  const names = new Set(identityEdits.keys());
  if (!empty) {
    for (const name of CLEARED) names.add(name);
    for (const name of await under("data/meta/")) if (name.endsWith(".json")) names.add(name);
    for (const name of await under("site/src/data/blog/")) names.add(name);
    for (const name of await under("site/public/blog/")) names.add(name);
    for (const name of await readdir(root)) if (LIST.test(name)) names.add(name);
    for (const name of await under(".github/ISSUE_TEMPLATE/")) if (name.endsWith(".yml")) names.add(name);
  }
  const present = [];
  for (const name of [...names].sort()) if (await exists(name)) present.push(name);
  return present;
}

// Copies the files, under their relative paths, to .work/before-fresh/<YYYYMMDD-HHMMSS>/ of the local
// clock; a second run within the same second gets -2 after the stamp. Returns the directory's
// relative path and the names copied.
export async function backup(names) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  let dir = `.work/before-fresh/${stamp}/`;
  for (let n = 2; await exists(dir); n += 1) dir = `.work/before-fresh/${stamp}-${n}/`;
  const copied = [];
  for (const name of names) {
    const from = new URL(name, root);
    if (!(await exists(name))) continue;
    const to = new URL(name, new URL(dir, root));
    await mkdir(dirname(fileURLToPath(to)), { recursive: true });
    await copyFile(from, to);
    copied.push(name);
  }
  return { dir, copied };
}

export async function main(argv) {
  const identity = parseIdentity(argv);
  const plan = identity ? await planIdentity(identity) : { edits: new Map() };
  const { papers, projects, posts, empty } = await isEmpty();
  const touched = await filesTouched({ empty, identityEdits: plan.edits });
  // Before the first write: what this run is about to rewrite or delete, as it is now.
  const saved = touched.length ? await backup(touched) : null;
  for (const [name, content] of plan.edits) await write(name, content);
  if (empty) console.log("The repository is empty already.");
  else await emptyRepository({ papers, projects, posts });
  // The blog the posts of the website are linked with (sync-blog.mjs) is the owner's, and the tag
  // that links a post to this collection is kept there; both follow the identity.
  if (identity) await writeJson("data/blog.json", { ...JSON.parse(await text("data/blog.json")), source: `https://${identity.owner}.github.io`, ...(identity.blogTag ? { tags: [identity.blogTag] } : {}) });
  // The generated files carry the identity in their links and names, and the collection's size in
  // their counts: they are made again from the emptied repository.
  for (const script of ["scripts/generate-readme.mjs", "scripts/generate-forms.mjs"]) {
    const { stdout, stderr } = await run(process.execPath, [script], { cwd: fileURLToPath(root) });
    if (stdout.trim()) console.log(stdout.trim());
    if (stderr.trim()) console.error(stderr.trim());
  }
  if (identity) console.log(`Replaced the identity: ${identity.owner}/${identity.repository}, "${identity.siteName}" by ${identity.authorName}.`);
  if (saved) {
    console.log(`\nBackup: ${saved.dir} (${saved.copied.length} files, as they were before this run)`);
    console.log(`To restore: copy its files back into the repository as they are (cp -R ${saved.dir}. .), then run the quality gate again (npm run validate, npm test, and the build of the site).`);
  }
  console.log("\nNext, by hand, for the new topic:");
  for (const [files, what] of BY_HAND) console.log(`  ${files.padEnd(46)} ${what}`);
  console.log("Then: npm run validate, npm test, and the build of the site.");
}

async function emptyRepository({ papers, projects, posts }) {
  // 1. The collection and what was synchronized for it.
  const arxiv = JSON.parse(await text("data/meta/arxiv.json"));
  const github = JSON.parse(await text("data/meta/github.json"));
  const citations = JSON.parse(await text("data/meta/citations.json"));
  const blog = JSON.parse(await text("data/blog.json"));
  await writeJson("data/papers.json", []);
  await writeJson("data/projects.json", []);
  await writeJson("data/meta/arxiv.json", { synced: arxiv.synced, source: arxiv.source, papers: {} });
  await writeJson("data/meta/github.json", { synced: github.synced, source: github.source, repos: {} });
  await writeJson("data/meta/citations.json", { synced: citations.synced, source: citations.source, counts: {}, edges: [] }, 0);
  await writeJson("data/blog.json", { synced: blog.synced, source: blog.source, tags: blog.tags, posts: [] });

  // 2. The posts of the website, their Markdown, their snapshots, and their figures.
  await write("site/src/data/posts.js", "// Post metadata. The Markdown bodies live in ./blog and are loaded by Vite (see blogMarkdown.js).\nexport const blogPosts = [];\n");
  await write("site/src/data/blogMarkdown.js", [
    "// Long-form posts are written in Markdown and loaded with Vite's ?raw suffix. They live apart",
    "// from the post metadata in posts.js, so the metadata can also be imported outside Vite.",
    "// A post is registered here in both languages, by the id it has in posts.js.",
    "export const blogMarkdown = { en: {}, zh: {} };",
    "",
  ].join("\n"));
  for (const name of await readdir(new URL("site/src/data/blog/", root))) {
    if (name.endsWith(".md")) await remove(`site/src/data/blog/${name}`);
  }
  await writeJson("site/src/data/blog/snapshot.json", {});
  for (const name of await readdir(new URL("site/public/blog/", root))) {
    if (name.endsWith(".svg")) await remove(`site/public/blog/${name}`);
  }
  // The drawing functions stay as examples of a figure; the list is what the generator reads.
  const generator = await text("scripts/generate-figures.mjs");
  const start = generator.indexOf("export const figures = [");
  const end = generator.indexOf("];", start);
  if (start === -1 || end === -1) throw new Error("scripts/generate-figures.mjs holds no list of figures; empty it by hand");
  await write("scripts/generate-figures.mjs", `${generator.slice(0, start)}export const figures = [];${generator.slice(end + 2)}`);

  // 3. The floor the tests hold the collection to. The line must be there exactly once: a test file
  // changed by hand is reported rather than guessed at.
  const test = await text("scripts/validate.test.mjs");
  const floors = [...test.matchAll(/^const FLOOR = \{.*\};$/gm)];
  if (floors.length !== 1) throw new Error(`scripts/validate.test.mjs: expected one FLOOR line, found ${floors.length}; set it to zero by hand`);
  await write("scripts/validate.test.mjs", test.replace(floors[0][0], "const FLOOR = { papers: 0, projects: 0 };"));

  const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  console.log(`Removed ${count(papers.length, "paper")} with their metadata, ${count(projects.length, "project")} with theirs, and ${count(posts, "post")} with their figures.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2)).catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  });
}
