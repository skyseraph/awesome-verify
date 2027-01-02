// Writes the issue forms of the repository from scripts/lib/forms.mjs: one for a paper, one for a
// project, one for a correction, and the issue chooser's settings. The forms are generated so that
// their checkboxes always offer the values of the taxonomy.
// Usage: node scripts/generate-forms.mjs [--check]
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REPO_URL } from "../site/src/lib/site.js";
import { DESCRIPTION_LIMIT, forms, renderForm } from "./lib/forms.mjs";

const OUT = new URL("../.github/ISSUE_TEMPLATE/", import.meta.url);

const chooser = [
  "# Issues that add an entry or report an error use the forms in this directory.",
  "blank_issues_enabled: true",
  "contact_links:",
  '  - name: "How to contribute / 如何贡献"',
  `    url: ${JSON.stringify(`${REPO_URL}/blob/main/CONTRIBUTING.md`)}`,
  '    about: "Inclusion criteria and the ways to add an entry. / 收录标准与新增条目的方法。"',
  "",
].join("\n");

// The generated files and where they live.
export const formFiles = {
  "config.yml": chooser,
  ...Object.fromEntries(Object.values(forms).map((form) => [form.file, renderForm(form)])),
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.slice(2).some((arg) => arg !== "--check")) throw new Error("Usage: node scripts/generate-forms.mjs [--check]");
  const check = process.argv.includes("--check");
  const changed = [];
  for (const [name, content] of Object.entries(formFiles)) {
    const file = new URL(name, OUT);
    let current;
    try { current = await readFile(file, "utf8"); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    if (current === content) continue;
    changed.push(name);
    if (!check) {
      await mkdir(OUT, { recursive: true });
      await writeFile(file, content);
    }
  }
  for (const name of changed) {
    const text = `issue form ${name}`;
    if (check) console.error(`The ${text} is stale. Run: node scripts/generate-forms.mjs`);
    else console.log(`Wrote the ${text}.`);
  }
  if (check && changed.length) process.exitCode = 1;
  if (!changed.length) console.log("The issue forms match their description.");
  // A description longer than GitHub shows would end mid-sentence.
  for (const form of Object.values(forms)) {
    for (const field of form.fields) {
      if (field.description?.length > DESCRIPTION_LIMIT) {
        console.error(`${form.file}: the description of "${field.label}" has ${field.description.length} characters (limit ${DESCRIPTION_LIMIT})`);
        process.exitCode = 1;
      }
    }
  }
}
