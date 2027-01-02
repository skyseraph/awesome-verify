// Adds a paper or a project from the answers of an issue form (see .github/ISSUE_TEMPLATE) or from
// a JSON file with the same answers: the metadata is fetched, the record is written with it, and the
// README and the complete lists are regenerated. The report describes the outcome for the workflow
// that opens the pull request, and lists what is still missing before the entry can be merged.
// Usage: node scripts/add-entry.mjs (--issue <issue.json> | --answers <answers.json> --kind paper|project)
//                                  [--report <report.json>] [--dry-run]
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchArxivPapers } from "./lib/arxiv.mjs";
import { fail } from "./lib/cli.mjs";
import { detectForm, forms, parseAnswers } from "./lib/forms.mjs";
import { fetchRelease, fetchRepo } from "./lib/github.mjs";
import { placeBy, propose, suggestions, today } from "./lib/intake.mjs";
import { renderPages } from "./generate-readme.mjs";
import { validateCatalog } from "./validate.mjs";
import { assemble } from "../site/src/lib/assemble.js";

const root = (path) => new URL(`../${path}`, import.meta.url);
const readJson = async (url) => JSON.parse(await readFile(url, "utf8"));
const writeJson = (url, value) => writeFile(url, `${JSON.stringify(value, null, 1)}\n`);

// Text for Markdown outside a code block: nothing in it can link, mention, or emphasise.
const plain = (text) => String(text).replace(/[\\`*_{}[\]<>@#|~]/g, "\\$&");
const safeName = (login) => String(login ?? "").replace(/[^\w-]/g, "");
const short = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);
const list = (items) => items.map((item) => `- ${item}`).join("\n");

// What a check asks of an entry, written for the reviewer of the draft rather than for a log.
const askOf = (id, problem) => ({
  "summary is empty": "The English summary is empty.",
  "summaryZh is empty": "The Chinese summary (`summaryZh`) is empty.",
  "summaryZh has no Chinese text": "The Chinese summary (`summaryZh`) contains no Chinese text.",
}[problem.slice(id.length + 2)] ?? `${problem.slice(id.length + 2)[0].toUpperCase()}${problem.slice(id.length + 3)}.`);

const USAGE = "Usage: node scripts/add-entry.mjs (--issue <file> | --answers <file> --kind paper|project) [--report <file>] [--dry-run]";

// The command line: either an issue saved as JSON, or a file of answers and their kind.
export function parseArgs(argv) {
  const options = { "dry-run": false };
  for (let index = 0; index < argv.length; index += 1) {
    const name = argv[index];
    if (name === "--dry-run") {
      options["dry-run"] = true;
      continue;
    }
    if (!["--issue", "--answers", "--kind", "--report"].includes(name) || argv[index + 1] === undefined) throw new Error(USAGE);
    options[name.slice(2)] = argv[++index];
  }
  if (Boolean(options.issue) === Boolean(options.answers)) throw new Error("Give either --issue or --answers");
  if (options.answers && !forms[options.kind]) throw new Error("--answers needs --kind paper or --kind project");
  return options;
}

export async function addEntry({ issue, answers: given, kind: givenKind, dryRun = false }) {
  const [paperNotes, projectNotes, arxiv, github, citations] = await Promise.all(
    ["data/papers.json", "data/projects.json", "data/meta/arxiv.json", "data/meta/github.json", "data/meta/citations.json"].map((path) => readJson(root(path))),
  );

  let kind = givenKind;
  let answers = given;
  if (issue) {
    const form = detectForm(issue.body);
    if (!form) return { outcome: "ignored", reasons: ["The issue was not written with a form that adds an entry."] };
    kind = form.kind;
    answers = parseAnswers(issue.body, form);
  }
  const form = forms[kind];
  const about = { number: issue?.number, author: issue?.author };
  const who = issue?.author ? `, @${safeName(issue.author)}` : "";
  // The answer left on the issue, for the contributor and for the record.
  const rejected = (reasons, again = "Add what is missing to the issue, then close and reopen it: the draft is then made again.") => ({
    outcome: "rejected",
    kind,
    reasons,
    about,
    comment: [`Thank you${who}. This ${kind} could not be drafted yet:`, "", list(reasons.map(plain)), "", again].join("\n"),
  });

  const { record, problems, duplicateOf } = propose(kind, answers, { added: today(), papers: paperNotes, projects: projectNotes });
  if (duplicateOf) return { ...rejected([`The collection already has this entry: see \`${duplicateOf}\`.`], "There is nothing left to do; this issue can be closed."), duplicate: true };
  if (problems.length) return rejected(problems);

  // The metadata the entry needs, so that the record is never written without it.
  let meta;
  if (kind === "paper") {
    const { papers: fetched } = await fetchArxivPapers([record.id], { log: console.error });
    meta = fetched[record.id];
    if (!meta) return rejected([`arXiv has no record ${record.id}; check the link or the id.`]);
  } else {
    try {
      meta = { ...await fetchRepo(record.repo), release: await fetchRelease(record.repo) };
    } catch (error) {
      return rejected([`GitHub could not read ${record.repo}: ${error.message}.`]);
    }
    if (meta.archived) return rejected([`${record.repo} is archived; archived repositories are not included.`]);
  }

  // The record goes where the website would list it: papers by date of first submission, projects by stars.
  const rankOf = kind === "paper"
    ? (note) => arxiv.papers[note.id]?.published
    : (note) => github.repos[note.repo]?.stars;
  const nextPapers = kind === "paper" ? placeBy(paperNotes, record, rankOf) : paperNotes;
  const nextProjects = kind === "project" ? placeBy(projectNotes, record, rankOf) : projectNotes;
  const nextArxiv = kind === "paper"
    ? { ...arxiv, papers: Object.fromEntries(Object.entries({ ...arxiv.papers, [record.id]: meta }).sort(([a], [b]) => a.localeCompare(b))) }
    : arxiv;
  const projectOrder = [...new Set(nextProjects.map((note) => note.repo))];
  const nextGithub = kind === "project"
    // Repository metadata follows the order of the project list, as after a full sync.
    ? { ...github, repos: Object.fromEntries(projectOrder.filter((repo) => github.repos[repo] || repo === record.repo).map((repo) => [repo, repo === record.repo ? meta : github.repos[repo]])) }
    : github;

  const catalog = assemble({ paperNotes: nextPapers, projectNotes: nextProjects, arxiv: nextArxiv, github: nextGithub, citations });
  const pages = renderPages(await readFile(root("README.md"), "utf8"), catalog);
  // What the collection's own checks still ask of this entry, then what the form left open.
  const todo = [...new Set([
    ...validateCatalog(catalog).filter((problem) => problem.startsWith(`${record.id}:`)).map((problem) => askOf(record.id, problem)),
    ...suggestions(form, record),
  ])];
  const name = short(kind === "paper" ? meta.title : record.name, 300);
  const facts = kind === "paper"
    ? { link: `https://arxiv.org/abs/${record.id}`, byline: `${meta.authors.slice(0, 3).join(", ")}${meta.authors.length > 3 ? " et al." : ""} · first posted ${meta.published}`, detail: meta.journalRef || meta.comment }
    : { link: `https://github.com/${record.repo}`, byline: `${meta.stars.toLocaleString("en-US")} stars · ${meta.license ?? "no license detected"} · ${meta.language ?? "language not detected"}`, detail: meta.description };

  if (!dryRun) {
    if (kind === "paper") await writeJson(root("data/papers.json"), nextPapers);
    else await writeJson(root("data/projects.json"), nextProjects);
    if (kind === "paper") await writeJson(root("data/meta/arxiv.json"), nextArxiv);
    else await writeJson(root("data/meta/github.json"), nextGithub);
    for (const [name, content] of Object.entries(pages)) await writeFile(root(name), content);
  }

  const heading = `Add ${kind} ${record.id}`;
  return {
    outcome: "drafted",
    kind,
    id: record.id,
    title: kind === "paper" ? meta.title : meta.description || record.name,
    branch: `add/${kind}-${record.id}`,
    todo,
    // A project's name is its address, so the title would repeat itself when both are the same.
    pullTitle: kind === "paper" ? `${heading}: ${short(meta.title, 72 - heading.length - 2)}` : (record.name === record.id ? heading : `${heading}: ${short(record.name, 72 - heading.length - 2)}`),
    pullBody: [
      about.number ? `Drafted from #${about.number}${about.author ? `, suggested by @${safeName(about.author)}` : ""}. Closes #${about.number}.` : "Drafted from a JSON file of answers.",
      "",
      `**${plain(name)}**`,
      "",
      `<${facts.link}> · ${plain(facts.byline)}`,
      facts.detail ? `\n${plain(facts.detail)}` : "",
      "",
      "The record as it was added:",
      "",
      "```json",
      JSON.stringify(record, null, 2),
      "```",
      "",
      "### To finish before merging",
      "",
      todo.length ? list(todo.map(plain)) : "- Nothing: the entry passes every check of the collection.",
      "",
      "Edit the record in the `data/` file directly on this branch; the checks run again when you push.",
    ].join("\n"),
    comment: [
      `Thank you${who}. A draft pull request was opened for this ${kind}; a maintainer reviews it before it is merged.`,
      "",
      "Still to do before it can be merged:",
      "",
      todo.length ? list(todo.map(plain)) : "- Nothing: the entry passes every check of the collection.",
    ].join("\n"),
    // The complete lists as written: one file each, or an index and one file per year when a list is split.
    files: ["README.md", ...Object.keys(pages).filter((name) => name !== "README.md"), ...(kind === "paper" ? ["data/papers.json", "data/meta/arxiv.json"] : ["data/projects.json", "data/meta/github.json"])],
    dryRun: Boolean(dryRun),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    // As every script of the repository does: what is missing, the usage, and the status 1 — no stack.
    fail(error.message === USAGE ? USAGE : `${error.message}\n${USAGE}`);
  }
  const report = await addEntry({
    issue: options.issue ? JSON.parse(await readFile(resolve(options.issue), "utf8")) : null,
    answers: options.answers ? JSON.parse(await readFile(resolve(options.answers), "utf8")) : null,
    kind: options.kind,
    dryRun: Boolean(options["dry-run"]),
  });
  const text = JSON.stringify(report, null, 1);
  if (options.report) await writeFile(resolve(options.report), `${text}\n`);
  else console.log(text);
}
