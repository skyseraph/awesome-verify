import test from "node:test";
import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { blocks, darkImage, headings, inlineTokens, resolveImage, resolveLink, slug } from "../site/src/lib/markdown.js";
import { BASE, routeFromPath } from "../site/src/lib/navigation.js";
import { blogPosts } from "../site/src/data/posts.js";
import { loadCatalog } from "./lib/load.mjs";

const BLOG = new URL("../site/src/data/blog/", import.meta.url);
const FIGURES = new URL("../site/public/blog/", import.meta.url);
const LINK = /(?:paper|project):([^\s)]+)|^([-\w/]+(?:\?[^()\s]*)?)$/;

const sample = [
  "A paragraph that",
  "wraps across lines with **bold**, *emphasis*, `code` and [a paper](paper:2310.06770).",
  "",
  "## A heading & more",
  "",
  "- first",
  "- second with [a list](papers/?layer=Orchestration)",
  "",
  "1. ordered",
  "2. items",
  "",
  "> a quote",
  "> that continues",
  "",
  "| Layer | Papers |",
  "| --- | ---: |",
  "| [Harness](project:claude-code) | 180 |",
  "",
  "```bash",
  "npm test",
  "  indented line",
  "```",
  "",
  "---",
  "",
  "![Alt text|A caption](blog/care-stages.en.svg)",
  "",
  "### Subheading",
].join("\n");

test("inline text splits into typed tokens", () => {
  assert.deepEqual(inlineTokens("plain `a*b` text"), [
    { type: "text", text: "plain " },
    { type: "code", text: "a*b" },
    { type: "text", text: " text" },
  ]);
  assert.deepEqual(inlineTokens("**bold** and *em*"), [
    { type: "strong", children: [{ type: "text", text: "bold" }] },
    { type: "text", text: " and " },
    { type: "em", children: [{ type: "text", text: "em" }] },
  ]);
  assert.deepEqual(inlineTokens("[out](https://example.com/a?b=1) [in](graph/)"), [
    { type: "link", href: "https://example.com/a?b=1", external: true, children: [{ type: "text", text: "out" }] },
    { type: "text", text: " " },
    { type: "link", href: "graph/", external: false, children: [{ type: "text", text: "in" }] },
  ]);
  assert.equal(inlineTokens("a \\*not emph\\* b")[0].text, "a *not emph* b");
  // Emphasis nests, and a marker that closes nothing stays text.
  assert.deepEqual(inlineTokens("a *em **strong** tail* b"), [
    { type: "text", text: "a " },
    { type: "em", children: [{ type: "text", text: "em " }, { type: "strong", children: [{ type: "text", text: "strong" }] }, { type: "text", text: " tail" }] },
    { type: "text", text: " b" },
  ]);
  assert.deepEqual(inlineTokens("2 * 3 and `code`, *unclosed"), [
    { type: "text", text: "2 * 3 and " },
    { type: "code", text: "code" },
    { type: "text", text: ", *unclosed" },
  ]);
});

test("the reader splits a post into blocks", () => {
  const types = blocks(sample).map((block) => block.type);
  assert.deepEqual(types, ["p", "h", "list", "list", "quote", "table", "code", "hr", "figure", "h"]);
  const [paragraph, heading, list, ordered, quote, table, code, , figure, sub] = blocks(sample);
  assert.equal(paragraph.text, "A paragraph that wraps across lines with **bold**, *emphasis*, `code` and [a paper](paper:2310.06770).");
  assert.equal(heading.level, 2);
  assert.equal(sub.level, 3);
  assert.equal(list.ordered, false);
  assert.deepEqual(list.items, ["first", "second with [a list](papers/?layer=Orchestration)"]);
  assert.equal(ordered.ordered, true);
  assert.deepEqual(ordered.items, ["ordered", "items"]);
  assert.equal(quote.text, "a quote that continues");
  assert.deepEqual(table.head, ["Layer", "Papers"]);
  assert.deepEqual(table.rows, [["[Harness](project:claude-code)", "180"]]);
  assert.equal(code.lang, "bash");
  assert.equal(code.text, "npm test\n  indented line");
  assert.deepEqual(figure, { type: "figure", src: "blog/care-stages.en.svg", alt: "Alt text", caption: "A caption" });
  // A fence that is never closed keeps the rest of the text.
  assert.deepEqual(blocks("```js\nlet x = 1;"), [{ type: "code", lang: "js", text: "let x = 1;" }]);
  assert.deepEqual(blocks("A table without a header row\n| --- |"), blocks("A table without a header row"));
});

test("heading ids follow the anchors of the table of contents", () => {
  assert.equal(slug("Agent & harness"), "agent-harness");
  assert.equal(slug("What's new?"), "what-s-new");
  assert.equal(slug("从 IDE 到 Agent"), "从-ide-到-agent");
  assert.deepEqual(headings(sample).map(({ level, id }) => [level, id]), [[2, "a-heading-more"], [3, "subheading"]]);
  // Level-four headings are part of the text and stay out of the table of contents.
  assert.equal(headings("#### Deep\n\n## Top").length, 1);
});

test("links and images resolve against the site base", () => {
  assert.equal(resolveLink("paper:2310.06770", BASE), `${BASE}papers/2310.06770/`);
  assert.equal(resolveLink("project:swe-bench", BASE), `${BASE}projects/swe-bench/`);
  assert.equal(resolveLink("papers/?layer=Orchestration", BASE), `${BASE}papers/?layer=Orchestration`);
  assert.equal(resolveLink("https://arxiv.org/abs/2310.06770", BASE), "https://arxiv.org/abs/2310.06770");
  assert.equal(resolveLink("#from-ide-to-agent", BASE), "#from-ide-to-agent");
  assert.equal(resolveImage("blog/care-stages.en.svg", BASE), `${BASE}blog/care-stages.en.svg`);
  assert.equal(resolveImage("https://example.com/a.png", BASE), "https://example.com/a.png");
  assert.equal(darkImage("blog/care-stages.en.svg"), "blog/care-stages.en-dark.svg");
  assert.equal(darkImage("blog/photo.png"), null);
  assert.equal(darkImage("https://example.com/a.svg"), null);
});

// The targets a post links to: entries of the collection and pages of this site.
function targets(text) {
  const hrefs = [];
  const visit = (tokens) => { for (const token of tokens) token.href ? hrefs.push(token.href) : token.children && visit(token.children); };
  for (const block of blocks(text)) {
    for (const value of [block.text, ...(block.items ?? []), ...(block.head ?? []), ...(block.rows?.flat() ?? []), block.caption].filter(Boolean)) visit(inlineTokens(value));
  }
  return hrefs;
}

const catalog = await loadCatalog();
const paperIds = new Set(catalog.papers.map(({ id }) => id));
const projectIds = new Set(catalog.projects.map(({ id }) => id));

async function readPost(id, lang) {
  return readFile(new URL(`${id}.${lang}.md`, BLOG), "utf8");
}

test("every post exists in both languages with the same structure", async () => {
  const files = (await readdir(BLOG)).filter((name) => name.endsWith(".md")).sort();
  assert.deepEqual(files, blogPosts.flatMap(({ id }) => [`${id}.en.md`, `${id}.zh.md`]).sort());
  for (const { id } of blogPosts) {
    const [en, zh] = await Promise.all([readPost(id, "en"), readPost(id, "zh")]);
    assert.ok(/[\u4e00-\u9fff]/.test(zh) && !/[\u4e00-\u9fff]/.test(en), `${id} is not split by language`);
    const outline = (text) => headings(text).map(({ level }) => level);
    assert.deepEqual(outline(zh), outline(en), `${id}: the two languages outline different sections`);
    assert.deepEqual(targets(zh).sort(), targets(en).sort(), `${id}: the two languages link to different places`);
    for (const [lang, text] of [["en", en], ["zh", zh]]) {
      const ids = headings(text).map(({ id: anchor }) => anchor);
      assert.equal(new Set(ids).size, ids.length, `${id}.${lang}: two headings share an anchor`);
      // A figure is drawn for the language that reads it.
      for (const block of blocks(text)) {
        if (block.type === "figure") assert.ok(block.src.endsWith(`.${lang}.svg`), `${id}.${lang}: ${block.src}`);
      }
    }
  }
});

test("posts link to entries that exist, to pages the site serves, and to figures on disk", async () => {
  const dimensions = { papers: catalog.paperFilterDimensions, projects: catalog.projectFilterDimensions };
  const lightFigures = (await readdir(FIGURES)).filter((name) => name.endsWith(".svg") && !name.endsWith("-dark.svg"));
  const used = new Set();
  for (const { id } of blogPosts) {
    for (const lang of ["en", "zh"]) {
      const text = await readPost(id, lang);
      for (const block of blocks(text)) {
        if (block.type === "figure") {
          assert.ok(lightFigures.includes(block.src.slice("blog/".length)), `${id}.${lang}: no figure ${block.src}`);
          used.add(block.src.slice("blog/".length));
          await access(new URL(darkImage(block.src).slice("blog/".length), FIGURES));
        }
      }
      for (const href of targets(text)) {
        const [, entry, page] = LINK.exec(href) ?? [];
        if (href.startsWith("paper:")) assert.ok(paperIds.has(entry), `${id}.${lang}: no paper ${entry}`);
        else if (href.startsWith("project:")) assert.ok(projectIds.has(entry), `${id}.${lang}: no project ${entry}`);
        else if (page) {
          const url = new URL(href, `https://example.org${BASE}`);
          const route = routeFromPath(url.pathname);
          assert.notEqual(route.tab, "notFound", `${id}.${lang}: ${href} is not a page`);
          if (route.tab === "papers" || route.tab === "projects") {
            // A filter link names a real dimension and only values from its options.
            for (const [dimension, value] of url.searchParams) {
              const options = dimensions[route.tab].find(({ id: name }) => name === dimension)?.options;
              assert.ok(options, `${id}.${lang}: ${route.tab} has no filter ${dimension}`);
              assert.ok(options.some(({ value: option }) => option === value), `${id}.${lang}: ${dimension}=${value} is not an option`);
            }
          } else assert.equal(url.search, "", `${id}.${lang}: ${href} carries a query the page does not read`);
        } else assert.fail(`${id}.${lang}: unexpected link ${href}`);
      }
    }
  }
  assert.deepEqual(lightFigures.filter((name) => !used.has(name)), [], "figures no post shows");
});
