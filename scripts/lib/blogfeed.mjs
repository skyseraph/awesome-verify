// Reads the feed of one tag of the author's blog and turns it into the posts the website lists
// under "From the blog". The blog is built with Hugo, which writes an RSS file for every tag, so
// one request lists every post that carries the tag. Pure functions: no network, no files.
import { blogPosts } from "../../site/src/data/posts.js";

// The pages a post can sit on: a section of the blog, and for a series page the name of its series.
const SECTIONS = ["posts", "series", "thoughts", "life", "ainews", "aiproduct", "projects", "video"];

const decode = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const field = (xml, tag) => (xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) ?? [])[1] ?? "";
const unmark = (text) => text.trim().replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();

// Where a post sits on the blog, and the id it is known by here: its path.
export function locate(url) {
  const parts = new URL(url).pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const section = SECTIONS.includes(parts[0]) ? parts[0] : null;
  const slug = parts.at(-1) ?? "";
  // A series page is /series/<name>/<year>/<number>/; the series itself is the part after "series".
  const series = section === "series" && parts.length > 2 ? parts[1] : null;
  return { id: parts.join("/"), slug, section, series };
}

// The day a post was published, in the blog's own timezone: taken from the text, not from Date.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function feedDate(text) {
  const match = /^\w{3},\s+(\d{1,2})\s+(\w{3})\s+(\d{4})/.exec(text.trim());
  if (!match) return null;
  const month = MONTHS.indexOf(match[2]);
  if (month === -1) return null;
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
}

// The first sentences of a text, cut at a sentence end; when no sentence ends in time, at a comma
// or a word boundary, marked with an ellipsis.
export function clip(text, limit) {
  if (text.length <= limit) return text;
  const head = text.slice(0, limit);
  const ends = (mark) => {
    const found = [];
    for (let index = head.indexOf(mark); index !== -1; index = head.indexOf(mark, index + 1)) found.push(index);
    return found;
  };
  // A full stop ends a sentence only when a space or the end of the text follows it.
  const sentence = ["。", "！", "？", "；"].flatMap(ends).concat(ends(".").filter((index) => !/\S/.test(head[index + 1] ?? ""))).reduce((best, index) => Math.max(best, index), -1);
  if (sentence >= limit * 0.35) return head.slice(0, sentence + 1);
  const word = [head.lastIndexOf("，"), head.lastIndexOf(","), head.lastIndexOf(" ")].reduce((best, index) => Math.max(best, index), -1);
  return `${head.slice(0, word >= limit * 0.5 ? word : limit).replace(/[\s,，]+$/, "")}…`;
}

// What a post is about, as plain text for its card. Headings and the blockquote the theme puts
// above the text are structure rather than prose, so they are left out.
export function plainSummary(html, limit = 170) {
  const text = String(html ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, " ")
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    // A tag's place is not a word gap: no space before Chinese punctuation, nor between two
    // Chinese characters, whether a letter or Chinese punctuation stands before the gap.
    .replace(/\s+([。，、；：！？）】》”])/g, "$1")
    .replace(/([\u4e00-\u9fff。，、；：！？”》）])\s+(?=[\u4e00-\u9fff“《（])/g, "$1")
    .trim();
  return clip(text, limit);
}

// One tag feed: the posts that carry the tag, newest first, each with its place on the blog.
export function parseTagFeed(xml) {
  const channel = (xml.match(/<channel>([\s\S]*?)<\/channel>/) ?? [])[1] ?? "";
  // An item without an address is not a post of the blog.
  const items = [...channel.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => item).filter((item) => field(item, "link").trim()).map((item) => {
    const url = field(item, "link").trim();
    return {
      ...locate(url),
      url,
      title: unmark(field(item, "title")),
      published: feedDate(field(item, "pubDate")),
      summary: plainSummary(decode(field(item, "description"))),
    };
  }).filter((post) => post.title && post.published);
  return { title: unmark(field(channel, "title")), link: field(channel, "link").trim(), items };
}

// A copy of a post of this website, exported for the blog by export-posts.mjs, carries the slug of
// that post (or the slug and "-en"). It is marked as that post's copy: the website lists the post
// from this repository and links the copy, instead of listing the article twice.
const sitePostOf = (slug) => blogPosts.find(({ id }) => slug === id || slug === `${id}-en`)?.id ?? null;

export function mergeTagFeeds(feeds) {
  const byId = new Map();
  for (const { items } of feeds) {
    for (const post of items) byId.set(post.id, { ...post, copyOf: sitePostOf(post.slug) });
  }
  return [...byId.values()].sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));
}
