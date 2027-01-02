// The issue forms through which a paper or a project enters the collection, and the reading of
// their answers. One description serves three purposes, so they cannot drift apart:
// generate-forms.mjs writes the forms GitHub shows, add-entry.mjs reads the issue a form produces,
// and intake.test.mjs compares what is on disk with this description.
import { paperDimensions, projectDimensions } from "../../data/taxonomy.js";

// The longest description a form field carries, so that GitHub shows all of it.
export const DESCRIPTION_LIMIT = 200;

const byId = (dimensions, id) => dimensions.find(({ id: dimensionId }) => dimensionId === id);

// A group of checkboxes for one facet dimension: its options are the values of the taxonomy, each
// named in English and Chinese. `facetRequired` is checked when the answers are read, because a
// GitHub form can only require single options, not "at least one of this group".
const facet = (dimensions, id, facetRequired = false) => {
  const dimension = byId(dimensions, id);
  return {
    id: `facet-${id}`,
    type: "checkboxes",
    label: `${dimension.label} / ${dimension.labelZh}`,
    description: dimension.help.summary,
    facet: id,
    facetRequired,
    options: dimension.help.items.map(({ value, labelZh }) => ({ value, label: labelZh === value ? value : `${value} · ${labelZh}` })),
  };
};

const summary = (lang) => (lang === "en"
  ? {
      id: "summary",
      type: "textarea",
      label: "Summary in English / 英文摘要",
      description: "One or two sentences, up to 900 characters: what the work does and what it found, with the numbers as the authors report them. No praise, no predictions.",
      required: true,
    }
  : {
      id: "summaryZh",
      type: "textarea",
      label: "Summary in Chinese / 中文摘要",
      description: "The same content in Chinese, system names kept in English. Leave empty and a maintainer writes it.",
    });

// The last field of a submission: a single box that must be ticked, which is how a GitHub form makes a confirmation compulsory.
const confirmation = (what) => ({
  id: "confirmation",
  type: "checkboxes",
  label: "Before you submit / 提交前",
  options: [{ value: "confirmed", label: `I read the ${what} and checked it against the inclusion criteria in CONTRIBUTING.md. / 我已读过${what === "paper" ? "论文" : "项目 README"}，并对照过 CONTRIBUTING.md 的收录标准。` }],
  confirm: true,
});

export const forms = {
  paper: {
    file: "add-paper.yml",
    kind: "paper",
    name: "Suggest a paper / 推荐论文",
    description: "Propose a research paper on AI-native quality care for the collection. / 向合集推荐一篇 AI Native 质量看护的论文。",
    title: "[Paper] ",
    labels: ["add-paper", "intake"],
    fields: [
      { id: "arxiv", type: "input", label: "arXiv link or id / arXiv 链接或编号", description: "The paper's page on arXiv, its id, or a PDF link. / 论文在 arXiv 上的链接或编号。", placeholder: "https://arxiv.org/abs/2405.15793", required: true },
      { id: "nickname", type: "input", label: "Short name / 简称", description: "The name the paper gives its own system or benchmark, such as SWE-agent. Leave empty when it has none. / 论文自己使用的名称；没有就留空。" },
      facet(paperDimensions, "layer", true),
      facet(paperDimensions, "contribution", true),
      facet(paperDimensions, "depth"),
      facet(paperDimensions, "box"),
      facet(paperDimensions, "role"),
      facet(paperDimensions, "novelty"),
      summary("en"),
      summary("zh"),
      { id: "code", type: "input", label: "Official code repository / 官方代码仓库", description: "The HTTPS link to the repository the paper names as its official code, if any. / 论文指明的官方代码仓库链接；没有就留空。", placeholder: "https://github.com/SWE-agent/SWE-agent" },
      { id: "venue", type: "input", label: "Venue / 发表处", description: "Only when the arXiv record, the publisher, or the authors state the acceptance, as in ICSE 2026. / 仅当来源写明录用信息时填写，如 ICSE 2026。", placeholder: "ICLR 2024" },
      confirmation("paper"),
    ],
  },
  project: {
    file: "add-project.yml",
    kind: "project",
    name: "Suggest a project / 推荐开源项目",
    description: "Propose an open-source project that verifies or tests what AI generates. / 向合集推荐一个验证或测试 AI 产出的开源项目。",
    title: "[Project] ",
    labels: ["add-project", "intake"],
    fields: [
      { id: "repo", type: "input", label: "GitHub repository / GitHub 仓库", description: "The repository's link or its owner/name. It must be public, have source code, and not be archived. / 仓库链接或 owner/name；须公开、有源码、未归档。", placeholder: "https://github.com/SWE-agent/SWE-agent", required: true },
      { id: "name", type: "input", label: "Project name / 项目名称", description: "How the project calls itself; the repository's name is used when left empty. / 项目自己的名字；留空则用仓库名。" },
      facet(projectDimensions, "layer", true),
      facet(projectDimensions, "package", true),
      facet(projectDimensions, "depth"),
      facet(projectDimensions, "box"),
      facet(projectDimensions, "maturity"),
      facet(projectDimensions, "governance"),
      facet(projectDimensions, "activity"),
      summary("en"),
      summary("zh"),
      { id: "docs", type: "input", label: "Documentation / 文档链接", description: "An HTTPS link to the documentation. Leave empty to use the repository's homepage. / 文档的 HTTPS 链接；留空则用仓库主页。", placeholder: "https://docs.example.com" },
      { id: "paper", type: "input", label: "Linked paper / 关联论文", description: "The arXiv id of a paper already in the collection whose official code this repository is. / 该仓库是其官方代码的论文编号；论文须已在合集中。", placeholder: "2405.15793" },
      confirmation("project"),
    ],
  },
  correction: {
    file: "correction.yml",
    kind: "correction",
    name: "Report an error / 纠错",
    description: "A wrong summary, a label that fits badly, or a dead link. / 摘要有误、标签不当或链接失效。",
    title: "[Correction] ",
    labels: ["correction"],
    fields: [
      { id: "entry", type: "input", label: "Entry / 条目", description: "A link to the paper, the repository, or its page on the website. / 论文、仓库或网站详情页的链接。", placeholder: "https://arxiv.org/abs/2405.15793", required: true },
      { id: "problem", type: "textarea", label: "What is wrong / 问题所在", description: "Quote the sentence or name the label. / 请引用原句或指出标签。", required: true },
      { id: "fix", type: "textarea", label: "Suggested fix / 修改建议", description: "What it should say instead, with a source where there is one. / 应改成什么；如有依据请附来源。" },
    ],
  },
};

// The forms that add an entry, by kind.
export const intakeForms = Object.values(forms).filter(({ kind }) => kind === "paper" || kind === "project");

// A string as YAML: JSON strings are valid double-quoted YAML scalars, and quoting every string
// keeps words such as yes, no, and none from being read as Booleans.
const scalar = (value) => JSON.stringify(String(value));

export function renderForm(form) {
  const lines = [`name: ${scalar(form.name)}`, `description: ${scalar(form.description)}`, `title: ${scalar(form.title)}`, `labels: [${form.labels.map(scalar).join(", ")}]`, "body:"];
  for (const field of form.fields) {
    lines.push(`  - type: ${field.type}`, `    id: ${field.id}`, "    attributes:", `      label: ${scalar(field.label)}`);
    if (field.description) lines.push(`      description: ${scalar(field.description)}`);
    if (field.placeholder) lines.push(`      placeholder: ${scalar(field.placeholder)}`);
    if (field.options) {
      lines.push("      options:");
      for (const option of field.options) lines.push(`        - label: ${scalar(option.label)}`, ...(field.confirm ? ["          required: true"] : []));
    } else if (field.required) lines.push("    validations:", "      required: true");
  }
  return `${lines.join("\n")}\n`;
}

// The form an issue was written with, told by the heading of its first field; null for any other issue.
export function detectForm(markdown) {
  const headings = new Set([...String(markdown ?? "").matchAll(/^### (.+?)\s*$/gm)].map(([, label]) => label));
  return intakeForms.find((form) => headings.has(form.fields[0].label)) ?? null;
}

// The answers of a submitted form. GitHub writes each answer under a heading that repeats the
// field's label; ticked boxes are list items. A checkbox group yields the values of the ticked
// options, a text field its text.
export function parseAnswers(markdown, form) {
  const answers = {};
  const fields = new Map(form.fields.map((field) => [field.label, field]));
  let field = null;
  for (const line of String(markdown ?? "").split(/\r?\n/)) {
    const heading = /^### (.+?)\s*$/.exec(line);
    if (heading && fields.has(heading[1])) {
      field = fields.get(heading[1]);
      answers[field.id] ??= field.options ? [] : "";
      continue;
    }
    // A line inside an answer that looks like a heading belongs to the answer.
    if (!field) continue;
    const box = /^- \[([ xX])\] (.*)$/.exec(line);
    if (box && field.options) {
      const option = /^- \[[xX]\]/.test(line) ? field.options.find(({ label }) => label === box[2]) : null;
      if (option) answers[field.id].push(option.value);
    } else if (!field.options && !box) answers[field.id] += `${line}\n`;
  }
  for (const [id, value] of Object.entries(answers)) {
    if (typeof value === "string") answers[id] = value.trim().replace(/^_No response_$/, "").trim();
  }
  return answers;
}
