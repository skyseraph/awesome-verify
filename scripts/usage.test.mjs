import test from "node:test";
import assert from "node:assert/strict";
import { run, SCAFFOLD } from "./lib/testing.mjs";

// Without arguments a script prints what is missing and its usage, and exits with 1: never a stack,
// which names files of the machine and says nothing about what to type.
test("add-entry.mjs without arguments says what is missing and prints its usage, without a stack", async () => {
  const { code, stdout, stderr } = await run(process.execPath, ["scripts/add-entry.mjs"], { cwd: SCAFFOLD });
  assert.equal(code, 1);
  assert.equal(stdout, "");
  assert.match(stderr, /^Error: Give either --issue or --answers\nUsage: node scripts\/add-entry\.mjs \(--issue <file> \| --answers <file> --kind paper\|project\) \[--report <file>\] \[--dry-run\]\n$/);
  assert.doesNotMatch(stderr, /\n\s+at /);
  const unknown = await run(process.execPath, ["scripts/add-entry.mjs", "--unknown", "x"], { cwd: SCAFFOLD });
  assert.equal(unknown.code, 1);
  assert.match(unknown.stderr, /^Error: Usage: node scripts\/add-entry\.mjs /);
  const answered = await run(process.execPath, ["scripts/add-entry.mjs", "--answers", "a.json"], { cwd: SCAFFOLD });
  assert.equal(answered.code, 1);
  assert.match(answered.stderr, /^Error: --answers needs --kind paper or --kind project\nUsage: node scripts\/add-entry\.mjs /);
});

test("the merge and the check, without arguments, print how they are run from the root of a collection", async () => {
  const merge = await run(process.execPath, ["scripts/merge-records.mjs"], { cwd: SCAFFOLD });
  assert.equal(merge.code, 1);
  assert.match(merge.stderr, /^Error: Usage: node scripts\/merge-records\.mjs \[--root <collection>\] <draft\.mjs\|draft\.json>… \[--meta <meta\.json>\]… \[--require layer,package\] \[--write\]\nAn option with a value is repeated to give more than one: --meta a\.json --meta b\.json\.\nRun in the root of a collection \(npm run merge\), or give --root\./);
  const check = await run(process.execPath, ["scripts/records.mjs"], { cwd: SCAFFOLD });
  assert.equal(check.code, 1);
  assert.match(check.stderr, /^Error: Usage: node scripts\/records\.mjs \[--root <collection>\] \[--kind paper\|project\] \[--require layer,package\] <draft\.mjs\|draft\.json>…\nRun in the root of a collection, or give --root\./);
});
