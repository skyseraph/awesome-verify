// Refreshes data/blog.json: the posts of the author's blog that carry a chosen tag, read from the
// blog's tag feeds. The website lists them under "From the blog", so an article published on the
// blog appears here by itself; the tag is the whole association. Add the tag to a post on the blog
// and the next sync lists it here; remove the tag and the next sync drops it.
// The tag is kept in data/blog.json itself, the one place: export-posts.mjs writes it on every post
// it exports for the blog. Without --tag the tags there are read.
// Usage: node scripts/sync-blog.mjs [--tag <tag>]
import { readFile, writeFile } from "node:fs/promises";
import { readJson } from "./lib/cli.mjs";
import { OWNER } from "../site/src/lib/site.js";
import { mergeTagFeeds, parseTagFeed } from "./lib/blogfeed.mjs";
import { getText } from "./lib/http.mjs";

// The author's blog is published as a GitHub user site.
const SOURCE = `https://${OWNER}.github.io`;
const target = new URL("../data/blog.json", import.meta.url);
const args = process.argv.slice(2);
if (args.length && !(args.length === 2 && args[0] === "--tag")) throw new Error("Usage: node scripts/sync-blog.mjs [--tag <tag>]");
let tags;
try {
  tags = (await readJson(target)).tags ?? [];
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  tags = [];
}
if (args.length) tags = [args[1]];
if (!tags.length) throw new Error(`no tag to read: give one with --tag, or set "tags" in ${target.pathname}`);

const feeds = [];
for (const tag of tags) {
  // Hugo lower-cases a tag in the address of its feed.
  const url = `${SOURCE}/tags/${encodeURIComponent(tag.toLowerCase())}/index.xml`;
  console.log(`Reading ${url}`);
  try {
    const feed = parseTagFeed(await getText(url));
    console.log(`  ${feed.items.length} post(s) carry the tag "${tag}"`);
    feeds.push(feed);
  } catch (error) {
    // A tag no post carries has no page; that is an empty list, not a failure.
    if (error.status !== 404) throw error;
    console.log(`  no post carries the tag "${tag}" yet`);
  }
}
const posts = mergeTagFeeds(feeds);
await writeFile(target, `${JSON.stringify({ synced: new Date().toISOString().slice(0, 10), source: SOURCE, tags, posts }, null, 1)}\n`);
console.log(`Wrote ${posts.length} post(s) to data/blog.json.`);
