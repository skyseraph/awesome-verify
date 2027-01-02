// A small Markdown reader for the blog posts: headings, paragraphs, lists, quotes, tables, code
// blocks, figures, and inline links, emphasis, and code. It only turns text into tokens and blocks,
// so it also runs in Node (scripts/markdown.test.mjs); Markdown.jsx turns them into elements.
import { detailPath } from "./navigation.js";

// Escapes that Markdown allows before a punctuation sign.
export const unescapeMarkdown = (text) => text.replace(/\\([\\`*_{}\[\]()#+\-.!_>])/g, "$1");

// The index of the marker that closes a span opened before `from`, or -1. Escaped characters never
// close a span, a span never crosses a line, a doubled marker inside a single one belongs to the
// nested span it opens, and an asterisk next to a space is not a marker at all.
function closingMarker(text, marker, from) {
  for (let i = from; i < text.length; i++) {
    if (text[i] === "\\") { i++; continue; }
    if (text[i] === "\n") return -1;
    if (!text.startsWith(marker, i)) continue;
    if (marker === "*" && text[i + 1] === "*") {
      const nested = closingMarker(text, "**", i + 2);
      if (nested < 0) continue;
      i = nested + 1;
      continue;
    }
    if (i === from || /\s/.test(text[i - 1])) return -1;
    return i;
  }
  return -1;
}

// Splits a run of text into text, strong, em, code, and link tokens.
export function inlineTokens(text) {
  const tokens = [];
  let plain = "";
  const flush = () => {
    if (plain) tokens.push({ type: "text", text: unescapeMarkdown(plain) });
    plain = "";
  };
  for (let i = 0; i < text.length;) {
    const rest = text.slice(i);
    const link = /^\[([^\]\n]+)\]\(([^)\s]+)\)/.exec(rest);
    let marker = /^\*\*|^\*|^`/.exec(rest)?.[0];
    // Emphasis opens only next to the text it marks.
    if ((marker === "*" || marker === "**") && !/\S/.test(rest[marker.length] ?? "")) marker = undefined;
    const end = marker ? closingMarker(text, marker, i + marker.length) : -1;
    if (link) {
      flush();
      tokens.push({ type: "link", href: link[2], external: /^https?:\/\//.test(link[2]), children: inlineTokens(link[1]) });
      i += link[0].length;
    } else if (end >= 0) {
      flush();
      if (marker === "`") tokens.push({ type: "code", text: unescapeMarkdown(text.slice(i + 1, end)) });
      else tokens.push({ type: marker === "**" ? "strong" : "em", children: inlineTokens(text.slice(i + marker.length, end)) });
      i = end + marker.length;
    } else {
      // A lone marker, or an escape, is plain text.
      plain += rest[0] === "\\" ? rest.slice(0, 2) : rest[0];
      i += rest[0] === "\\" ? 2 : 1;
    }
  }
  flush();
  return tokens;
}

// Where a link in a post points: an absolute URL; paper:<id> or project:<id> for an entry of the
// collection; or a page of this site written without its base, such as papers/?layer=Harness.
export function resolveLink(href, base) {
  if (/^(https?:\/\/|#)/.test(href)) return href;
  const entry = /^(paper|project):(.+)$/.exec(href);
  if (entry) return detailPath(entry[1] === "paper" ? "papers" : "projects", entry[2]);
  return `${base}${href}`;
}

const isOrdered = (line) => /^\d+\.\s/.test(line);
const isRule = (line) => /^([-*])\s*(?:\1\s*){2,}$/.test(line);
const isFence = (line) => /^```/.test(line);
const isSeparatorRow = (line) => /^ *\|? *:?-+:? *( ?\| *:?-+:? *)*\|? *$/.test(line);
const cells = (line) => line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());

// Splits the text into blocks: heading, list, quote, table, code, rule, figure, or paragraph.
export function blocks(text) {
  const result = [];
  let paragraph = [];
  let code = null;
  const flush = () => {
    if (paragraph.length) result.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (code) {
      // The closing fence ends the block; every other line is kept verbatim, including its indentation.
      if (isFence(line)) {
        result.push({ type: "code", lang: code.lang, text: code.lines.join("\n") });
        code = null;
      } else code.lines.push(raw);
    } else if (isFence(line)) {
      flush();
      code = { type: "code", lang: line.slice(3).trim(), lines: [] };
    } else if (!line) {
      flush();
    } else if (/^#{2,4}\s/.test(line)) {
      flush();
      result.push({ type: "h", level: line.match(/^#+/)[0].length, text: line.replace(/^#+\s*/, "") });
    } else if (isRule(line)) {
      flush();
      result.push({ type: "hr" });
    } else if (/^!\[.*\]\(.*\)$/.test(line)) {
      flush();
      const alt = line.slice(2, line.indexOf("]"));
      const src = line.slice(line.indexOf("(") + 1, -1);
      const caption = alt.split("|");
      result.push({ type: "figure", src: unescapeMarkdown(src), alt: caption[0].trim(), caption: caption.slice(1).join("|").trim() });
    } else if (line.startsWith("|")) {
      flush();
      if (isSeparatorRow(line)) continue;
      const row = cells(line);
      const last = result.at(-1);
      if (last?.type === "table") last.rows.push(row);
      else result.push({ type: "table", head: row, rows: [] });
    } else if (line.startsWith("> ")) {
      flush();
      const last = result.at(-1);
      const quote = line.slice(2);
      if (last?.type === "quote") last.text += ` ${quote}`;
      else result.push({ type: "quote", text: quote });
    } else if (line.startsWith("- ") || isOrdered(line)) {
      flush();
      const last = result.at(-1);
      const item = line.replace(/^- /, "").replace(/^\d+\.\s/, "");
      if (last?.type === "list" && last.ordered === isOrdered(line)) last.items.push(item);
      else result.push({ type: "list", ordered: isOrdered(line), items: [item] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  if (code) result.push({ type: "code", lang: code.lang, text: code.lines.join("\n") });
  return result;
}

// The id of a heading, which is also the anchor its table of contents links to.
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "");

// The headings a table of contents lists.
export function headings(text) {
  return blocks(text).filter((block) => block.type === "h" && block.level <= 3).map((block) => ({ level: block.level, text: block.text, id: slug(block.text) }));
}

// Post images live under public/blog/; other sources are full URLs.
export const resolveImage = (src, base) => (/^https?:\/\//.test(src) ? src : `${base}${src}`);

// A figure saved as an SVG has a dark variant next to it (see scripts/generate-themes.mjs).
export const darkImage = (src) => (/\.svg$/.test(src) && !/^https?:\/\//.test(src) ? src.replace(/\.svg$/, "-dark.svg") : null);
