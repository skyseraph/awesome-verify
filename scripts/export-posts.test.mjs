import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { BASE } from "../site/src/lib/navigation.js";
import { AUTHOR_NAME, SITE_NAME, SITE_ORIGIN } from "../site/src/lib/site.js";
import { BLOG, blogPost, CATEGORIES, forBlog, SELF_NAME_ZH, TAGS } from "./export-posts.mjs";

const site = `${SITE_ORIGIN}${BASE}`.replace(/\/$/, "");
const yamlString = (text) => JSON.stringify(String(text));
// The header lines as the exporter writes them, from what it reads: the blog's tags and category.
const tagsLine = () => `tags: [${TAGS.map(yamlString).join(", ")}]`;
const categoriesLine = () => `categories: [${CATEGORIES.map(yamlString).join(", ")}]`;

test("the tags a post is exported with start with the one that links it to the collection", async () => {
  const { tags } = JSON.parse(await readFile(new URL("../data/blog.json", import.meta.url), "utf8"));
  assert.deepEqual(TAGS.slice(0, tags.length), tags);
});

test("forBlog shows a figure by its caption, at the address of the published website", () => {
  const out = forBlog("![A bar chart, from 1 to 309|Research papers by year.](blog/papers-by-year.zh.svg)");
  assert.equal(out, `![Research papers by year.](${site}/blog/papers-by-year.zh.svg)`);
  // Without the bar, the alternative text is all the figure says about itself.
  assert.equal(forBlog("![Five rows.](blog/from-ide-to-verify.zh.svg)"), `![Five rows.](${site}/blog/from-ide-to-verify.zh.svg)`);
});

test("forBlog makes every link of the website absolute", () => {
  const out = forBlog("[SWE-agent](paper:2405.15793) and [OpenCode](project:opencode); [the list](papers/?layer=Surface), [outside](https://arxiv.org), [here](#part)");
  assert.equal(out, `[SWE-agent](${site}/papers/2405.15793/) and [OpenCode](${site}/projects/opencode/); [the list](${site}/papers/?layer=Surface), [outside](https://arxiv.org), [here](#part)`);
});

test("forBlog names the collection where a post says 本站 or this site", () => {
  assert.equal(forBlog("本站收录了 568 篇论文。"), `${SELF_NAME_ZH} 合集收录了 568 篇论文。`);
  assert.equal(forBlog("This site collects papers; this site lists them."), `${SITE_NAME} collects papers; ${SITE_NAME} lists them.`);
});

test("blogPost writes the header of the blog and opens with where the text comes from", () => {
  // A post as the exporter reads it; the website's own posts are not needed for that.
  const post = { id: "example", title: "An example post", titleZh: "一篇示例文章", published: "2026-12-24", guide: false };
  const [zhHeader, zhNote, zhBody] = blogPost(post, "zh", "本站收录了论文。\n", { taken: "2026-12-24" }).split("\n---\n");
  for (const line of ['title: "一篇示例文章"', "date: 2026-12-24T09:00:00+08:00", categoriesLine(), tagsLine(), "toc: true", "draft: true"]) assert.ok(zhHeader.includes(line), line);
  assert.ok(zhNote.startsWith(`> 作者：${AUTHOR_NAME}  \n`), zhNote);
  assert.ok(zhNote.includes(`(${site}/blog/example/)`), zhNote);
  // The other language of the post sits on the blog too, under its own address.
  assert.ok(zhNote.includes(`(${BLOG}/posts/2026/example-en/)`), zhNote);
  assert.equal(zhBody.trim(), `${SELF_NAME_ZH} 合集收录了论文。`);

  const [enHeader, enNote, enBody] = blogPost(post, "en", "This site collects papers.\n", { taken: "2026-12-24" }).split("\n---\n");
  assert.ok(enHeader.includes('title: "An example post"'), enHeader);
  assert.ok(enNote.startsWith(`> Author: ${AUTHOR_NAME}  \n`), enNote);
  assert.ok(enNote.includes(`(${BLOG}/posts/2026/example/)`), enNote);
  assert.equal(enBody.trim(), `${SITE_NAME} collects papers.`);
});
