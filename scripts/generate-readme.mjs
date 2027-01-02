// Fills the generated sections of README.md from the same collections the site shows. Each list is
// grouped along one dimension, the care stage, for papers and for projects alike. The same script
// writes PAPERS.md and PROJECTS.md, where every entry appears once with its summary; a list too
// long for GitHub to render is written in one file per year instead, with an index in its place, and
// a year that is still too long into parts of its own.
// Usage: node scripts/generate-readme.mjs [--check]
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE } from "../site/src/lib/navigation.js";
import { projectMetaDimensions } from "../data/taxonomy.js";
import { SITE_NAME, SITE_ORIGIN } from "../site/src/lib/site.js";
import { licenseLabel, ORGANIZING, organizingOf } from "../site/src/lib/taxonomy.js";
import { loadCatalog } from "./lib/load.mjs";

const readmePath = fileURLToPath(new URL("../README.md", import.meta.url));
// A value that is safe inside a Markdown table cell.
export const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll("|", "&#124;").replaceAll("[", "&#91;")
  .replaceAll("]", "&#93;").replaceAll("*", "&#42;").replaceAll("_", "&#95;")
  .replaceAll("\n", " ");
const link = (title, url) => `[${escape(title)}](${url})`;
const table = (headers, rows) => [
  `| ${headers.join(" | ")} |`, `| ${headers.map(() => ":---").join(" | ")} |`,
  ...rows.map((row) => `| ${row.join(" | ")} |`),
].join("\n");
const newest = (a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title, "en");
// A project without a name (which validate.mjs reports) is ordered by its id, not stopped on.
const mostStarred = (a, b) => b.stars - a.stars || (a.nickname ?? a.id).localeCompare(b.nickname ?? b.id, "en");
// The dimension both lists are grouped by. It is looked up by name and reported when the taxonomy
// does not have it, rather than crashed on.
const layer = (dimensions) => {
  const found = organizingOf(dimensions);
  if (!found) throw new Error(`The taxonomy has no "${ORGANIZING}" dimension, which the README groups both lists by (renderCatalog in scripts/generate-readme.mjs); rename the dimension, or change the grouping there`);
  return found;
};
// The labels of an entry under that dimension. A record without them is reported too: left out
// silently, it would be missing from the README while PAPERS.md still lists it.
const layersOf = (entry, kind) => {
  const values = entry.facets?.[ORGANIZING];
  if (!Array.isArray(values)) throw new Error(`The ${kind} ${entry.id} has no "${ORGANIZING}" label, which the README groups every entry by; run npm run validate`);
  return values;
};
// A count in words, so that the lists do not go stale when the taxonomy gains a dimension: "ten dimensions".
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const inWords = (number) => NUMBER_WORDS[number] ?? String(number);

// The project tables name the packaging of each project beside its name: the dimension the taxonomy
// records it under, and the column's heading. A collection that records something else beside the
// name changes it here; a record without the dimension shows an empty cell.
export const PACKAGING = { dimension: "package", header: "Packaging" };
const packaging = (project) => (project.facets?.[PACKAGING.dimension] ?? []).join(", ");

// The anchor GitHub gives a heading: lower case, punctuation dropped, spaces turned into hyphens.
export const anchor = (heading) => heading.toLowerCase().replace(/[^a-z0-9 _-]/g, "").replaceAll(" ", "-");

export const renderCounts = ({ papers, projects }) => `**${papers.length} research papers · ${projects.length} open-source projects**`;

export function renderCatalog({ papers, projects, paperFilterDimensions, projectFilterDimensions }) {
  const sections = [
    "## Papers",
    `[Filter papers on the website →](${SITE_ORIGIN}${BASE}papers/)`,
    "Grouped by care stage and ordered by first publication on arXiv, newest first. A paper appears under every stage it studies. Conference labels reflect the venue recorded in the collection; unlabelled papers are arXiv preprints.",
  ];
  for (const { value, description } of layer(paperFilterDimensions).help.items) {
    const group = papers.filter((paper) => layersOf(paper, "paper").includes(value)).sort(newest);
    sections.push(`### ${value}`, description, group.length
      ? table(["Paper", "Year", "Venue"], group.map((paper) => [link(paper.title, paper.arxiv), String(paper.year), escape(paper.venue)]))
      : "No entries yet.");
  }
  sections.push(
    "## Open-source projects",
    `[Filter projects on the website →](${SITE_ORIGIN}${BASE}projects/)`,
    "Grouped by care stage and ordered by GitHub stars, highest first. A project appears under every stage it is built for. Packaging labels are recorded in the collection; license labels are the ones GitHub detects in each repository.",
  );
  for (const { value, description } of layer(projectFilterDimensions).help.items) {
    const group = projects.filter((project) => layersOf(project, "project").includes(value)).sort(mostStarred);
    sections.push(`### ${value}`, description, group.length
      ? table(["Project", PACKAGING.header, "License"], group.map((project) => [link(project.nickname, project.url), escape(packaging(project)), escape(licenseLabel(project.license))]))
      : "No entries yet.");
  }
  return sections.join("\n\n");
}

export function replaceSection(markdown, name, content) {
  const start = `<!-- BEGIN GENERATED ${name} -->`;
  const end = `<!-- END GENERATED ${name} -->`;
  if (markdown.split(start).length !== 2 || markdown.split(end).length !== 2) {
    throw new Error(`Expected exactly one ${name} marker pair`);
  }
  const a = markdown.indexOf(start) + start.length;
  const b = markdown.indexOf(end);
  if (a > b) throw new Error(`Reversed ${name} markers`);
  return `${markdown.slice(0, a)}\n\n${content}\n\n${markdown.slice(b)}`;
}

const generated = "<!-- Generated by scripts/generate-readme.mjs from data/; do not edit by hand. -->";

// The whole collection on one page, to read from top to bottom: one row per entry, with its summary.
// GitHub renders no Markdown file above 512 KB, so a list that would outgrow that is written in one
// file per year instead (the year a paper was first posted on arXiv, the year a repository was
// created), and the list's own file becomes an index of those parts. A year that is still too long
// is cut, in the order of the list, into parts of its own (PAPERS-2026-1.md, PAPERS-2026-2.md).
export const LIST_LIMIT = 480 * 1024;
// The limit is on bytes, as GitHub counts them, not on characters.
const bytes = (text) => Buffer.byteLength(text, "utf8");
const suggest = (what) => `To suggest ${what}, open an issue or a pull request; see [CONTRIBUTING.md](CONTRIBUTING.md).`;
// The files of a list split by year, as PAPERS-2025.md, or by parts of a year, as PAPERS-2026-1.md.
const PART = /^(PAPERS|PROJECTS)-\d{4}(?:-\d+)?\.md$/;
// What a part's title, introduction, and table head take, with room to spare.
const PART_OVERHEAD = 1024;
const rowBytes = (row) => Buffer.byteLength(row.join(" | "), "utf8") + 6;

// `noun` is for the suggestion line ("a paper"); `one` and `many` for the parts of a split list.
function renderList({ name, title, noun, one, many, intro, headers, entries }) {
  // entries: [{ year, row }], in the order the list shows them.
  const rows = entries.map(({ row }) => row);
  // A row that no file under the limit can hold is an error, not a file GitHub will not render.
  for (const { row } of entries) {
    if (rowBytes(row) + PART_OVERHEAD >= LIST_LIMIT) throw new Error(`A row of ${name}.md is ${rowBytes(row)} bytes, too much for a file under the ${LIST_LIMIT} bytes GitHub renders: shorten its title or summary. The row starts: ${String(row[0]).slice(0, 80)}`);
  }
  const single = [generated, `# ${title}`, intro, suggest(noun), table(headers, rows)].join("\n\n");
  if (bytes(single) < LIST_LIMIT) return { [`${name}.md`]: single };
  const years = [...new Set(entries.map(({ year }) => year))].sort((a, b) => b.localeCompare(a));
  const count = (n) => `${n} ${n === 1 ? one : many}`;
  const part = (heading, lines, lead) => [
    generated,
    `# ${title}: ${heading}`,
    `${lead} Each appears once, with the summary written for the collection.`,
    table(headers, lines),
  ].join("\n\n");
  // A year's rows, cut into groups that each fit a file under the limit.
  const cuts = (lines) => {
    const groups = [[]];
    let size = 0;
    for (const line of lines) {
      const cost = rowBytes(line);
      if (groups.at(-1).length && size + cost + PART_OVERHEAD > LIST_LIMIT) { groups.push([]); size = 0; }
      groups.at(-1).push(line);
      size += cost;
    }
    return groups;
  };
  const groupsOf = new Map(years.map((year) => [year, cuts(entries.filter((entry) => entry.year === year).map(({ row }) => row))]));
  const splitAgain = years.some((year) => groupsOf.get(year).length > 1);
  const files = {
    [`${name}.md`]: [
      generated,
      `# ${title}`,
      `${intro} The list is too long for one page that GitHub renders, so it is split in one file per year${splitAgain ? ", and a year that is still too long into parts of its own" : ""}; every entry appears once, in the file of its year.`,
      table(["Year", "Entries", "File"], years.flatMap((year) => {
        const groups = groupsOf.get(year);
        if (groups.length === 1) return [[year, String(groups[0].length), `[${name}-${year}.md](${name}-${year}.md)`]];
        return groups.map((group, index) => [`${year}, part ${index + 1} of ${groups.length}`, String(group.length), `[${name}-${year}-${index + 1}.md](${name}-${year}-${index + 1}.md)`]);
      })),
      suggest(noun),
    ].join("\n\n"),
  };
  for (const year of years) {
    const groups = groupsOf.get(year);
    const order = `in the order of [the whole list](${name}.md)`;
    if (groups.length === 1) files[`${name}-${year}.md`] = part(year, groups[0], `The ${count(groups[0].length)} of ${year}, ${order}.`);
    else groups.forEach((group, index) => {
      files[`${name}-${year}-${index + 1}.md`] = part(`${year} (part ${index + 1} of ${groups.length})`, group, `Part ${index + 1} of ${groups.length} of the ${count(groups.reduce((total, lines) => total + lines.length, 0))} of ${year}, ${order}; this part holds ${count(group.length)}.`);
    });
  }
  return files;
}

export function renderLists({ papers, projects, paperFilterDimensions = [], projectFilterDimensions = [] }) {
  return {
    ...renderList({
      name: "PAPERS",
      title: "All papers",
      noun: "a paper",
      one: "paper",
      many: "papers",
      headers: ["Paper", "Year", "Venue", "What it does"],
      intro: `Every paper in [${SITE_NAME}](README.md): **${papers.length}**, newest first by first submission to arXiv. Each appears once, with the summary written for the collection. [The README](README.md#papers) groups the same papers by care stage; [the website](${SITE_ORIGIN}${BASE}papers/) filters them along ${inWords(paperFilterDimensions.length)} dimensions.`,
      entries: [...papers].sort(newest).map((paper) => ({
        year: String(paper.year),
        row: [
          paper.nickname ? `**${escape(paper.nickname)}** · ${link(paper.title, paper.arxiv)}` : link(paper.title, paper.arxiv),
          String(paper.year),
          escape(paper.venue),
          escape(paper.summary),
        ],
      })),
    }),
    ...renderList({
      name: "PROJECTS",
      title: "All projects",
      noun: "a project",
      one: "project",
      many: "projects",
      headers: ["Project", PACKAGING.header, "License", "What it does"],
      intro: `Every open-source project in [${SITE_NAME}](README.md): **${projects.length}**, most GitHub stars first. Each appears once, with the summary written for the collection. [The README](README.md#open-source-projects) groups the same projects by care stage; [the website](${SITE_ORIGIN}${BASE}projects/) filters them along ${inWords(projectFilterDimensions.length + projectMetaDimensions.length)} dimensions, from the taxonomy and from the repository metadata.`,
      entries: [...projects].sort(mostStarred).map((project) => ({
        year: String(project.created.slice(0, 4)),
        row: [
          link(project.nickname, project.url),
          escape(packaging(project)),
          escape(licenseLabel(project.license)),
          escape(project.summary),
        ],
      })),
    }),
  };
}

// Parts of a split list that are on disk although the collection no longer writes them: the file
// of a year that lost its last entry. `files` are the names in the repository's root directory.
export const leftoverParts = (files, pages) => files.filter((name) => PART.test(name) && !(name in pages));

export function renderReadme(markdown, catalog) {
  return replaceSection(replaceSection(markdown, "COUNTS", renderCounts(catalog)), "CATALOG", renderCatalog(catalog));
}

// Every file this script is responsible for, as it should be on disk.
export function renderPages(readme, catalog) {
  return { "README.md": renderReadme(readme, catalog), ...renderLists(catalog) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.slice(2).some((arg) => arg !== "--check")) throw new Error("Usage: node scripts/generate-readme.mjs [--check]");
  const check = process.argv.includes("--check");
  const pages = renderPages(await readFile(readmePath, "utf8"), await loadCatalog());
  const changed = [];
  for (const [name, content] of Object.entries(pages)) {
    const file = new URL(`../${name}`, import.meta.url);
    let current;
    try { current = await readFile(file, "utf8"); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    if (current === content) continue;
    changed.push(name);
    if (!check) await writeFile(file, content);
  }
  // The part of a year that lost its last entry is not written any more; it must not stay behind.
  const leftovers = leftoverParts(await readdir(new URL("../", import.meta.url)), pages);
  if (check) {
    if (changed.length) console.error(`${changed.join(", ")} ${changed.length === 1 ? "is" : "are"} stale. Run: node scripts/generate-readme.mjs`);
    for (const name of leftovers) console.error(`${name} is the part of a year that has no entry any more. Run: node scripts/generate-readme.mjs`);
    if (changed.length || leftovers.length) process.exitCode = 1;
    else console.log("README and the complete lists match the site data.");
  } else {
    for (const name of leftovers) {
      await rm(new URL(`../${name}`, import.meta.url));
      console.log(`Removed ${name}: its year has no entry any more.`);
    }
    if (changed.length) console.log(`Updated ${changed.join(", ")} from the site data.`);
    if (!changed.length && !leftovers.length) console.log("README and the complete lists are already up to date.");
  }
}
