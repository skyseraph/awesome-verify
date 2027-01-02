import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DESCRIPTION_LIMIT, detectForm, forms, parseAnswers } from "./lib/forms.mjs";
import { arxivIdOf, placeBy, propose, repoOf, slugOf, suggestions } from "./lib/intake.mjs";
import { formFiles } from "./generate-forms.mjs";
import { parseArgs } from "./add-entry.mjs";

const SUMMARY = "The system resolves repository issues with an agent that edits files and runs tests; it reports 12.5% of SWE-bench resolved.";
const [paper, project] = [forms.paper, forms.project];

// An issue as GitHub writes it from the paper form: each answer under the heading of its field.
function issueFrom(form, values) {
  return form.fields.map((field) => {
    if (field.options) {
      const ticked = new Set(values[field.id] ?? []);
      return `### ${field.label}\n\n${field.options.map((option) => `- [${ticked.has(option.value) ? "X" : " "}] ${option.label}`).join("\n")}`;
    }
    return `### ${field.label}\n\n${values[field.id] ?? "_No response_"}`;
  }).join("\n\n");
}

test("the issue forms on disk are the ones described in scripts/lib/forms.mjs", async () => {
  for (const [name, content] of Object.entries(formFiles)) {
    assert.equal(await readFile(new URL(`../.github/ISSUE_TEMPLATE/${name}`, import.meta.url), "utf8"), content, name);
  }
});

test("a form keeps what GitHub requires: unique ids and labels, distinct options, descriptions it shows in full", () => {
  for (const form of Object.values(forms)) {
    const ids = form.fields.map((field) => field.id);
    const labels = form.fields.map((field) => field.label);
    assert.equal(new Set(ids).size, ids.length, form.file);
    assert.equal(new Set(labels).size, labels.length, form.file);
    for (const field of form.fields) {
      assert.match(field.id, /^[A-Za-z0-9_-]+$/);
      if (field.description) assert.ok(field.description.length <= DESCRIPTION_LIMIT, `${form.file}: ${field.label}`);
      if (field.options) {
        const labels = field.options.map(({ label }) => label);
        assert.equal(new Set(labels).size, labels.length, field.id);
        assert.ok(!labels.includes("None"), field.id);
      }
    }
  }
});

test("the facet groups offer exactly the values of the taxonomy, in its order", () => {
  const layers = paper.fields.find(({ id }) => id === "facet-layer");
  assert.deepEqual(layers.options.map(({ value }) => value), ["Requirements care", "Design care", "Feature care", "Code care", "Release care", "Runtime care", "Verification orchestration", "Benchmarks & evaluation", "Whole lifecycle"]);
  assert.equal(project.fields.find(({ id }) => id === "facet-layer").options.map(({ value }) => value).join("|"), ["Requirements care", "Design care", "Feature care", "Code care", "Release care", "Runtime care", "Verification orchestration", "Benchmarks & evaluation"].join("|"));
  assert.ok(layers.options[0].label.includes("需求看护"));
});

test("the answers are read from an issue as GitHub writes it", () => {
  const body = issueFrom(paper, {
    arxiv: "https://arxiv.org/abs/2405.15793v1",
    nickname: "SWE-agent",
    "facet-layer": ["Code care", "Verification orchestration"],
    "facet-contribution": ["System"],
    "facet-depth": ["Dynamic"],
    summary: `${SUMMARY}\nA second paragraph, with a heading of its own:\n\n### Not a field of the form\n\nstill the answer.`,
    code: "https://github.com/SWE-agent/SWE-agent",
    confirmation: ["confirmed"],
  });
  const answers = parseAnswers(body, detectForm(body));
  assert.equal(detectForm(body).kind, "paper");
  assert.equal(answers.arxiv, "https://arxiv.org/abs/2405.15793v1");
  assert.equal(answers.nickname, "SWE-agent");
  assert.deepEqual(answers["facet-layer"], ["Code care", "Verification orchestration"]);
  assert.deepEqual(answers["facet-contribution"], ["System"]);
  assert.deepEqual(answers["facet-depth"], ["Dynamic"]);
  assert.deepEqual(answers["facet-box"], []);
  // An empty optional field, and a multi-line one that contains a heading.
  assert.equal(answers.summaryZh, "");
  assert.equal(answers.summary, `${SUMMARY}\nA second paragraph, with a heading of its own:\n\n### Not a field of the form\n\nstill the answer.`);
  assert.equal(answers.code, "https://github.com/SWE-agent/SWE-agent");
  assert.deepEqual(answers.confirmation, ["confirmed"]);
});

test("only an issue written with a form that adds an entry is a submission", () => {
  assert.equal(detectForm("### Something else\n\nA plain issue."), null);
  assert.equal(detectForm(issueFrom(forms.correction, { entry: "x", problem: "y" })), null);
  assert.equal(detectForm(""), null);
  const body = issueFrom(project, { repo: "SWE-agent/SWE-agent", "facet-layer": ["Code care"], "facet-package": ["Tool or CLI"], summary: SUMMARY, confirmation: ["confirmed"] });
  assert.equal(detectForm(body).kind, "project");
  const answers = parseAnswers(body, project);
  assert.equal(answers.repo, "SWE-agent/SWE-agent");
  assert.deepEqual(answers["facet-package"], ["Tool or CLI"]);
  assert.equal(answers.docs, "");
});

test("links and ids are read in the forms a contributor may write them", () => {
  assert.equal(arxivIdOf("https://arxiv.org/pdf/2405.15793v2"), "2405.15793");
  assert.equal(arxivIdOf("arXiv:2310.06770"), "2310.06770");
  assert.equal(arxivIdOf("2405.157931"), null);
  assert.equal(repoOf("https://github.com/OpenHands/OpenHands.git/"), "OpenHands/OpenHands");
  assert.equal(repoOf("https://www.github.com/anomalyco/opencode"), "anomalyco/opencode");
  assert.equal(repoOf("anthropics/claude-code"), "anthropics/claude-code");
  assert.equal(repoOf("https://gitlab.com/a/b"), null);
  assert.equal(slugOf("Hello, World!"), "hello-world");
});

test("a paper becomes a record with the labels of the taxonomy and the date of the day", () => {
  const answers = parseAnswers(issueFrom(paper, {
    arxiv: "2405.15793", nickname: "SWE-agent", "facet-layer": ["Code care", "Verification orchestration"], "facet-contribution": ["System"], "facet-depth": ["Dynamic"],
    summary: SUMMARY, summaryZh: "SWE-agent 让语言模型通过自定义接口编辑文件并运行测试。", code: "https://github.com/SWE-agent/SWE-agent.git", venue: "NeurIPS 2024", confirmation: ["confirmed"],
  }), paper);
  const { record, problems, duplicateOf } = propose("paper", answers, { added: "2026-12-25", papers: [{ id: "2310.06770" }], projects: [] });
  assert.deepEqual(problems, []);
  assert.equal(duplicateOf, null);
  assert.deepEqual(record, {
    id: "2405.15793", nickname: "SWE-agent", added: "2026-12-25", summary: SUMMARY, summaryZh: "SWE-agent 让语言模型通过自定义接口编辑文件并运行测试。",
    facets: { layer: ["Code care", "Verification orchestration"], contribution: ["System"], depth: ["Dynamic"], box: [], role: [], novelty: [] },
    venue: "NeurIPS 2024", code: ["https://github.com/SWE-agent/SWE-agent"],
  });
  // The venue is recorded only when it was given; the code list is there even when empty.
  const bare = propose("paper", { ...answers, venue: "", code: "", nickname: "" }, { added: "2026-12-25" });
  assert.equal("venue" in bare.record, false);
  assert.deepEqual(bare.record.code, []);
  assert.equal(bare.record.nickname, "");
});

test("a submission is refused, with its reasons in the order of the form, until it is complete", () => {
  assert.deepEqual(propose("paper", {}, { added: "2026-12-25" }).problems, [
    "give the paper's arXiv link or id",
    "choose at least one option under “Care stage / 看护环节”",
    "choose at least one option under “Contribution / 贡献类型”",
    "write the English summary",
    "tick the confirmation box",
  ]);
  assert.deepEqual(propose("paper", { arxiv: "2405.15793", summary: "x".repeat(901), confirmation: ["confirmed"] }, { added: "2026-12-25" }).problems, [
    "choose at least one option under “Care stage / 看护环节”",
    "choose at least one option under “Contribution / 贡献类型”",
    "the English summary has 901 characters; the limit is 900",
  ]);
  assert.deepEqual(propose("paper", { arxiv: "2405.15793", summary: SUMMARY, summaryZh: "No Chinese here.", confirmation: ["confirmed"] }, {}).problems, [
    "choose at least one option under “Care stage / 看护环节”",
    "choose at least one option under “Contribution / 贡献类型”",
    "the Chinese summary contains no Chinese text",
  ]);
  // An entry that is already in the collection is not a mistake to fix but a duplicate to point at.
  assert.equal(propose("paper", { arxiv: "2310.06770", confirmation: ["confirmed"] }, { papers: [{ id: "2310.06770" }] }).duplicateOf, "papers/2310.06770");
  const badCode = propose("paper", { arxiv: "2405.15793", "facet-layer": ["Verification orchestration"], "facet-contribution": ["System"], summary: SUMMARY, code: "https://gitlab.com/a/b", confirmation: ["confirmed"] }, {});
  assert.deepEqual(badCode.problems, ["“https://gitlab.com/a/b” is not a GitHub repository link"]);
  // A value the form does not offer, as from a hand-written file of answers.
  assert.deepEqual(propose("paper", { arxiv: "2405.15793", "facet-layer": ["Layer cake"], "facet-contribution": ["System"], summary: SUMMARY, confirmation: ["confirmed"] }, {}).problems, [
    "“Layer cake” is not an option under “Care stage / 看护环节”",
    "choose at least one option under “Care stage / 看护环节”",
  ]);
});

test("a project gets its address from its name, and a repository is only listed once", () => {
  const base = { repo: "https://github.com/max-sixty/worktrunk", "facet-layer": ["Runtime care"], "facet-package": ["Integration"], summary: SUMMARY, confirmation: ["confirmed"], docs: "https://worktrunk.dev" };
  const fresh = propose("project", base, { added: "2026-12-25", papers: [{ id: "2405.15793" }], projects: [{ id: "worktrunk-cli", repo: "someone/worktrunk-cli" }] });
  assert.deepEqual(fresh.problems, []);
  assert.equal(fresh.record.id, "worktrunk");
  assert.equal(fresh.record.name, "worktrunk");
  assert.equal(fresh.record.docs, "https://worktrunk.dev");
  assert.equal("paper" in fresh.record, false);
  // The same repository under another letter case, or another name for a taken address.
  assert.equal(propose("project", base, { projects: [{ id: "wt", repo: "Max-Sixty/Worktrunk" }] }).duplicateOf, "projects/wt");
  assert.equal(propose("project", base, { projects: [{ id: "worktrunk", repo: "a/b" }] }).record.id, "worktrunk-max-sixty");
  // A linked paper must already be in the collection.
  const missing = propose("project", { ...base, paper: "2405.15793" }, { papers: [] });
  assert.deepEqual(missing.problems, ["paper 2405.15793 is not in the collection yet; add it first"]);
  assert.equal(propose("project", { ...base, paper: "2405.15793" }, { papers: [{ id: "2405.15793" }] }).record.paper, "2405.15793");
  assert.deepEqual(propose("project", { ...base, docs: "http://insecure.example" }, {}).problems, ["the documentation link must start with https://"]);
});

test("a new record is placed by the rank the website lists its collection by", () => {
  const notes = [{ id: "a", n: 50 }, { id: "b", n: 30 }, { id: "c" }, { id: "d", n: 5 }];
  const rankOf = (note) => note.n;
  assert.deepEqual(placeBy(notes, { id: "new", n: 40 }, rankOf).map(({ id }) => id), ["a", "new", "b", "c", "d"]);
  assert.deepEqual(placeBy(notes, { id: "new", n: 90 }, rankOf).map(({ id }) => id), ["new", "a", "b", "c", "d"]);
  // An entry without a rank is the lowest, so the new record comes in front of it.
  assert.deepEqual(placeBy(notes, { id: "new", n: 1 }, rankOf).map(({ id }) => id), ["a", "b", "new", "c", "d"]);
  assert.deepEqual(placeBy([], { id: "new", n: 1 }, rankOf).map(({ id }) => id), ["new"]);
  // A date as the rank (papers by first posting): the new paper comes before the older one, and before an entry without a date.
  assert.deepEqual(placeBy([{ id: "a", d: "2025-01-01" }, { id: "b", d: "2024-01-01" }, { id: "none" }], { id: "new", d: "2024-06-01" }, (note) => note.d).map(({ id }) => id), ["a", "new", "b", "none"]);
  assert.deepEqual(placeBy([{ id: "none" }], { id: "new", d: "2024-06-01" }, (note) => note.d).map(({ id }) => id), ["new", "none"]);
});

test("the suggestions name the label groups the form left open", () => {
  const { record } = propose("paper", { arxiv: "2405.15793", "facet-layer": ["Verification orchestration"], "facet-contribution": ["System"], summary: SUMMARY, confirmation: ["confirmed"] }, {});
  const todo = suggestions(paper, record);
  // Four label groups were left open; the Chinese summary is the validator's to ask for.
  assert.deepEqual(todo, ["No verification depth given; add one if it applies.", "No box type given; add one if it applies.", "No role given; add one if it applies.", "No survey coverage given; add one if it applies."]);
});

test("the command line asks for an issue or for answers, and reads --dry-run", () => {
  // --dry-run must be honoured: a rehearsal must never touch the collection.
  assert.deepEqual(parseArgs(["--issue", "issue.json", "--dry-run", "--report", "report.json"]), { "dry-run": true, issue: "issue.json", report: "report.json" });
  assert.equal(parseArgs(["--issue", "issue.json"])["dry-run"], false);
  assert.deepEqual(parseArgs(["--answers", "answers.json", "--kind", "project", "--dry-run"]), { "dry-run": true, answers: "answers.json", kind: "project" });
  assert.throws(() => parseArgs(["--issue", "a.json", "--answers", "b.json"]));
  assert.throws(() => parseArgs(["--answers", "a.json"]));
  assert.throws(() => parseArgs(["--answers", "a.json", "--kind", "survey"]));
  assert.throws(() => parseArgs(["--unknown", "x"]));
  assert.throws(() => parseArgs(["--issue"]));
});
