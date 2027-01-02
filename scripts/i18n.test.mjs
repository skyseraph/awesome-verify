import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import * as copy from "../site/src/i18n.js";

// Every export shaped { en, zh } is a table of interface text.
const tables = Object.entries(copy).filter(([, value]) => value && typeof value === "object" && "en" in value && "zh" in value);
const kind = (value) => (Array.isArray(value) ? "array" : value === null ? "null" : typeof value);

// Where the two languages part ways: a key only one of them has, or a value of another kind.
function differences(en, zh, path) {
  if (kind(en) !== kind(zh)) return [`${path} is ${kind(en)} in English and ${kind(zh)} in Chinese`];
  if (!en || typeof en !== "object") return [];
  return [...new Set([...Object.keys(en), ...Object.keys(zh)])].flatMap((key) => {
    if (!(key in en)) return [`${path}.${key} is missing in English`];
    if (!(key in zh)) return [`${path}.${key} is missing in Chinese`];
    return differences(en[key], zh[key], `${path}.${key}`);
  });
}

test("every table of interface text says the same things in both languages", () => {
  assert.ok(tables.length >= 10, "the copy tables are expected to be found");
  for (const [name, table] of tables) assert.deepEqual(differences(table.en, table.zh, name), [], name);
});

// A property that is not set. An empty string inside an array is allowed: it is a path suffix there,
// as in the footer link to the repository itself.
const missingKeys = (value, path, inArray) => Object.entries(value).flatMap(([key, item]) => {
  if (item === undefined || item === null) return [`${path}.${key}`];
  if (item === "" && !inArray) return [`${path}.${key}`];
  return item && typeof item === "object" ? missingKeys(item, `${path}.${key}`, Array.isArray(item)) : [];
});

// A missing key renders as nothing, or as "undefined" inside a sentence, and nothing else fails.
test("no text is missing", () => {
  for (const [name, table] of tables) {
    assert.deepEqual(missingKeys(table.en, `${name}.en`, false), [], name);
    assert.deepEqual(missingKeys(table.zh, `${name}.zh`, false), [], name);
  }
});

test("the components only read keys that some table defines", () => {
  const keys = new Set();
  const collect = (value, depth) => {
    if (!value || typeof value !== "object" || depth > 4) return;
    for (const [key, item] of Object.entries(value)) {
      keys.add(key);
      collect(item, depth + 1);
    }
  };
  for (const table of tables) collect(table, 0);
  const sources = ["site/src/App.jsx", ...readdirSync("site/src/components").filter((name) => name.endsWith(".jsx")).map((name) => `site/src/components/${name}`)];
  const missing = sources.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/\b(text|copy|meta|card)\.([A-Za-z]+)\b/g)]
    .filter(([, , key]) => !keys.has(key))
    .map(([, object, key]) => `${file}: ${object}.${key}`));
  assert.deepEqual(missing, []);
});

// The value of a counted metric stands apart from its label, so a label takes the count alone.
test("in English, a count of one takes the singular and every other count the plural", () => {
  const one = [
    [copy.profileCopy.en.citations("1"), "1 citation (OpenAlex)"],
    [copy.profileCopy.en.stars(1), "1 star"],
    [copy.paperCardCopy.en.citations(1), "1 citation"],
    [copy.projectCardCopy.en.stars(1), "1 star"],
    [copy.graphCopy.en.referencesInCorpus(1), "link to in the collection"],
    [copy.graphCopy.en.totalCitations(1), "citation (OpenAlex)"],
    [copy.graphCopy.en.stars(1), "star"],
  ];
  for (const [text, expected] of one) assert.equal(text, expected);
  const other = [
    [copy.profileCopy.en.citations(0), "0 citations (OpenAlex)"],
    [copy.profileCopy.en.citations("2,178"), "2,178 citations (OpenAlex)"],
    [copy.profileCopy.en.stars("1K"), "1K stars"],
    [copy.paperCardCopy.en.citations(12), "12 citations"],
    [copy.projectCardCopy.en.stars("51.1万"), "51.1万 stars"],
    [copy.graphCopy.en.referencesInCorpus(2), "links to in the collection"],
    [copy.graphCopy.en.totalCitations(209), "citations (OpenAlex)"],
    [copy.graphCopy.en.stars(96000), "stars"],
  ];
  for (const [text, expected] of other) assert.equal(text, expected);
  // Chinese has no plural: the same texts keep their count, and the labels stay as they were.
  assert.equal(copy.profileCopy.zh.citations(1), "1 次引用（OpenAlex）");
  assert.equal(copy.profileCopy.zh.stars(1), "1 星标");
  assert.equal(copy.paperCardCopy.zh.citations(1), "1 次引用");
  assert.equal(copy.projectCardCopy.zh.stars(1), "1 星标");
  assert.equal(copy.graphCopy.zh.totalCitations(1), "次引用（OpenAlex）");
});
