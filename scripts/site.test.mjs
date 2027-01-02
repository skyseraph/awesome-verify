import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { layoutNetwork } from "../site/src/lib/layout.js";
import { brandParts, REPOSITORY, withStorageKeys } from "../site/src/lib/site.js";
test("a node without a nickname still gets a place, as validate.mjs reports the record", () => {
  const placed = layoutNetwork([{ id: "a" }, { id: "b", nickname: "Named", weight: 1 }], []);
  assert.deepEqual([...placed.keys()], ["a", "b"]);
  for (const { x, y, radius } of placed.values()) assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(radius));
});

test("the storage keys and the brand follow the repository name", async () => {
  // index.html cannot import: it carries a placeholder, filled in by the build, in both of its keys.
  const html = await readFile(new URL("../site/index.html", import.meta.url), "utf8");
  assert.equal(html.split("%REPOSITORY%").length - 1, 2);
  assert.doesNotMatch(html, /localStorage\.(get|set)Item\("(?!%REPOSITORY%)/);
  const filled = withStorageKeys(html);
  assert.ok(filled.includes(`localStorage.getItem("${REPOSITORY}-lang")`));
  assert.ok(filled.includes(`localStorage.getItem("${REPOSITORY}-theme")`));
  assert.doesNotMatch(filled, /%REPOSITORY%/);
  // The brand: the repository's first word light, the rest bold.
  assert.deepEqual(brandParts("awesome-ade"), ["awesome", "ade"]);
  assert.deepEqual(brandParts("awesome-gui-autonomous-testing-agent"), ["awesome", "gui-autonomous-testing-agent"]);
  assert.deepEqual(brandParts("collection"), ["collection", ""]);
});
