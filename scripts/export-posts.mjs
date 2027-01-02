// Writes the posts of this website as files for the author's blog, under inner/blog-export/: the
// header fields the blog uses, the tag that links a post to this collection, and links and figures
// rewritten to the addresses of the published website. Copy a file into the blog's content/posts/
// <year>/ and set "draft: false" to publish it there. sync-blog.mjs then recognises the copy and
// the website links it from its own post, instead of listing the article twice.
// The collection's name, the author, and the blog come from site/src/lib/site.js; the linking tag
// is the one data/blog.json keeps, which sync-blog.mjs reads.
// Usage: node scripts/export-posts.mjs
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { blogPosts } from "../site/src/data/posts.js";
import { BASE, postPath } from "../site/src/lib/navigation.js";
import { AUTHOR_NAME, OWNER, SITE_NAME, SITE_ORIGIN } from "../site/src/lib/site.js";
import { readJson } from "./lib/cli.mjs";
import { readSnapshots } from "./generate-figures.mjs";

const OUT = new URL("../inner/blog-export/", import.meta.url);
export const BLOG = `https://${OWNER}.github.io`;
// The blog's own header fields: the tags are the one that links a post to this collection (kept in
// data/blog.json) and a few of the blog's own; the category is the blog's.
export const CATEGORIES = ["技术"];
export const OTHER_TAGS = ["AI Testing", "Code Review", "LLM"];
export const TAGS = [...(await readJson(new URL("../data/blog.json", import.meta.url))).tags ?? [], ...OTHER_TAGS];

const yamlString = (text) => JSON.stringify(String(text));
const squash = (text) => text.replace(/\s+/g, " ").trim();

// The site's link syntax, as the Markdown reader of the website understands it, with every address
// made absolute for a page on another site.
function resolveLink(href) {
  if (/^(https?:\/\/|#)/.test(href)) return href;
  const entry = /^(paper|project):(.+)$/.exec(href);
  if (entry) return `${SITE_ORIGIN}${BASE}${entry[1] === "paper" ? "papers" : "projects"}/${entry[2]}/`;
  return `${SITE_ORIGIN}${BASE}${href}`;
}

// The posts call the collection "本站" and "this site". On the blog that would read as the blog
// itself, so the copy names the collection instead: the site name in English, and in Chinese the
// site name unless the collection writes it another way (a collection of a Chinese name sets
// SELF_NAME_ZH by hand).
export const SELF_NAME_ZH = SITE_NAME;
export const SELF = [["本站", `${SELF_NAME_ZH} 合集`], [/\bthis site\b/gi, SITE_NAME]];

export function forBlog(markdown) {
  const named = SELF.reduce((body, [from, to]) => body.replace(from, to), markdown);
  // A figure names its caption after a bar in the alternative text; the blog shows the light file.
  const withFigures = named.replace(/!\[([^\]\n]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
    const caption = squash(alt.split("|").slice(1).join("|")) || squash(alt);
    return `![${caption}](${resolveLink(src)})`;
  });
  return withFigures.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (_, text, href) => `[${text}](${resolveLink(href)})`);
}

// The note the blog's posts open with, saying where the text comes from.
function note(post, lang, snapshot) {
  const site = `${SITE_ORIGIN}${BASE}`;
  const kind = lang === "zh" ? (post.guide ? "指南文章" : "全景文章") : (post.guide ? "guide" : "landscape");
  const copy = (language) => (language === "zh" ? `${BLOG}/posts/${post.published.slice(0, 4)}/${post.id}/` : `${BLOG}/posts/${post.published.slice(0, 4)}/${post.id}-en/`);
  const lines = lang === "zh"
    ? [`作者：${AUTHOR_NAME}`, `原文：[${SITE_NAME} · ${post.titleZh}](${postPath(post.id).replace(BASE, site)})`, `本文是 [${SITE_NAME}](${site}) 合集的${kind}，文中数字取自 ${snapshot.taken} 的合集快照。`, `English version: [${post.title}](${copy("en")})`]
    : [`Author: ${AUTHOR_NAME}`, `Originally published at [${SITE_NAME} · ${post.title}](${postPath(post.id).replace(BASE, site)})`, `This is the ${kind} of the [${SITE_NAME}](${site}) collection; its numbers are the collection as synchronized on ${snapshot.taken}.`, `中文版：[${post.titleZh}](${copy("zh")})`];
  return lines.map((line) => `> ${line}  `).join("\n");
}

export function blogPost(post, lang, body, snapshot) {
  const header = [
    "---",
    `title: ${yamlString(lang === "zh" ? post.titleZh : post.title)}`,
    `date: ${post.published}T09:00:00+08:00`,
    `categories: [${CATEGORIES.map(yamlString).join(", ")}]`,
    `tags: [${TAGS.map(yamlString).join(", ")}]`,
    "pin: false",
    "toc: true",
    "draft: true",
    "---",
  ];
  return `${header.join("\n")}\n${note(post, lang, snapshot)}\n\n---\n\n${forBlog(body).trim()}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length > 2) throw new Error("Usage: node scripts/export-posts.mjs");
  const snapshots = await readSnapshots();
  const written = [];
  // A former export is replaced, so that no old copy is mistaken for the current one.
  await rm(OUT, { recursive: true, force: true });
  for (const post of blogPosts) {
    const snapshot = snapshots[post.id];
    if (!snapshot) throw new Error(`No snapshot for the post "${post.id}"; its figures are not dated`);
    for (const lang of ["zh", "en"]) {
      const body = await readFile(new URL(`../site/src/data/blog/${post.id}.${lang}.md`, import.meta.url), "utf8");
      const file = new URL(`content/posts/${post.published.slice(0, 4)}/${post.id}${lang === "en" ? "-en" : ""}.md`, OUT);
      await mkdir(new URL(".", file), { recursive: true });
      await writeFile(file, blogPost(post, lang, body, snapshot));
      written.push(file.pathname);
    }
  }
  await writeFile(new URL("README.md", OUT), `# Posts exported for ${BLOG}\n\n\`content/posts/<year>/\` holds every post of the website in Chinese (\`<id>.md\`) and in English (\`<id>-en.md\`), with the blog's header fields and the tag that links a post to ${SITE_NAME}.\n\nCopy a file into the same place of the blog's repository, set \`draft: false\`, and commit. After the blog is rebuilt, \`npm run sync:blog\` lists it here and the website links it from its own post.\n\nFigures are loaded from ${SITE_ORIGIN}${BASE}, so they show once that site is published.\n`);
  for (const file of written) console.log(`Wrote ${file.slice(file.indexOf("inner/"))}`);
}
