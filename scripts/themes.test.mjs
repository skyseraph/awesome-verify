import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { darkPalette, renderDarkSvg, themedAssets } from "./generate-themes.mjs";

test("the dark palette covers every color the artwork uses", async () => {
  for (const { directory, names } of themedAssets) {
    for (const name of names) {
      const light = await readFile(new URL(`${name}.svg`, directory), "utf8");
      for (const [, color] of light.matchAll(/(#[0-9a-f]{6})\b/gi)) assert.ok(darkPalette[color.toLowerCase()], `${name}.svg uses ${color}`);
    }
  }
});

test("the dark artwork is generated from the light files and stays in sync", async () => {
  for (const { directory, names } of themedAssets) {
    for (const name of names) {
      const light = await readFile(new URL(`${name}.svg`, directory), "utf8");
      const dark = await readFile(new URL(`${name}-dark.svg`, directory), "utf8");
      assert.equal(dark, renderDarkSvg(light), `${name}-dark.svg is stale`);
      // Text and geometry are untouched: only the colors differ.
      assert.equal(dark.replace(/#[0-9a-f]{6}\b/gi, "#"), light.replace(/#[0-9a-f]{6}\b/gi, "#"));
      assert.notEqual(dark, light);
    }
  }
});

test("an unmapped color stops the generator instead of shipping a bright patch", () => {
  assert.throws(() => renderDarkSvg('<rect fill="#123456"/>'), /Add a dark-theme mapping for #123456/);
  assert.equal(renderDarkSvg('<rect fill="#FFFFFF" stroke="#E4E8EF"/>'), '<rect fill="#0e1116" stroke="#262d37"/>');
});

test("a dark file never exists without its light source", async () => {
  for (const { directory, names } of themedAssets) {
    for (const name of names) await access(new URL(`${name}.svg`, directory));
  }
});
