import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { paperDimensions, projectDimensions } from "../data/taxonomy.js";
import { blogPosts } from "../site/src/data/posts.js";
import { loadCatalog } from "./lib/load.mjs";
import { organizingOf } from "../site/src/lib/taxonomy.js";

// Figures for the blog posts. The diagrams use the taxonomy's own labels. The charts count the
// collection as it stood when their post was written: the numbers are read from that post's own
// snapshot (site/src/data/blog/snapshot.json), not from the live catalog, so that adding an entry
// never rewrites a published post, and a new post never changes an older one. Each figure belongs
// to one post; `--snapshot <post>` takes a new snapshot for it from the live catalog, and the prose
// of a post is written against the same snapshot. Every figure is written in English and Chinese;
// scripts/generate-themes.mjs derives its dark variant.
const OUT = new URL("../site/public/blog/", import.meta.url);
const SNAPSHOT = new URL("../site/src/data/blog/snapshot.json", import.meta.url);

// The light palette of the website. generate-themes.mjs maps each of these colors to its dark twin.
const C = {
  canvas: "#ffffff", ink: "#0f172a", body: "#3f4a5f", muted: "#64748b",
  accent: "#4f46e5", accentDeep: "#3730a3", accentSoft: "#c7d2fe",
  tint: "#e9e9ff", tint2: "#f3f3ff", panel: "#f5f6fb", band: "#f7f8fc",
  line: "#e4e8ef", line2: "#cbd5e1",
  amber: "#b45309", blue: "#1d4ed8", teal: "#0f766e", rose: "#be123c",
};

const FONT = {
  en: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  zh: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Source Han Sans SC', -apple-system, sans-serif",
};
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

const escapeXml = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// A text line; anchor is "start", "middle", or "end".
const text = (x, y, value, { size = 14, fill = C.ink, weight = 500, anchor, spacing, mono } = {}) =>
  `    <text x="${x}" y="${y}"${mono ? ` font-family="${MONO}"` : ""} font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""}>${escapeXml(value)}</text>`;

// Several lines under each other.
const block = (x, y, values, { leading, ...style }) => values.map((value, index) => text(x, y + index * leading, value, style)).join("\n");

const arrowRight = (x1, x2, y, color = C.accent) => [
  `    <path d="M${x1} ${y}H${x2 - 8}" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`,
  `    <path d="M${x2 - 8} ${y - 7} ${x2} ${y} ${x2 - 8} ${y + 7}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
].join("\n");

const box = (x, y, width, height, fill, stroke = C.line, radius = 12) =>
  `    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`;

function svg(lang, width, height, title, description, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(title)}</title>
  <desc id="desc">${escapeXml(description)}</desc>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${C.canvas}" stroke="${C.line}"/>
  <g font-family="${FONT[lang]}">
${body}
  </g>
</svg>
`;
}

const paperLayer = organizingOf(paperDimensions);
const projectLayer = organizingOf(projectDimensions);

// The paper the guide uses to show how labels become a filter, and the filter it explains.
export const EXAMPLE = {
  id: "2406.12952",
  query: [["layer", "Code care"], ["depth", "Dynamic"], ["contribution", "Benchmark"], ["role", "Classic"]],
};

// The numbers a post's charts show, taken from the collection on one day.
export function takeSnapshot(catalog) {
  const tally = (items, keyOf) => {
    const counts = {};
    for (const item of items) counts[keyOf(item)] = (counts[keyOf(item)] ?? 0) + 1;
    return counts;
  };
  const perLayer = (items, dimension) => Object.fromEntries(dimension.options.map(({ value }) => [value, items.filter((item) => (item.facets?.[dimension.id] ?? []).includes(value)).length]));
  const example = catalog.papers.find(({ id }) => id === EXAMPLE.id);
  if (!example) throw new Error(`The facet figure expects paper ${EXAMPLE.id} (SWT-Bench) in the collection`);
  const query = Object.fromEntries(EXAMPLE.query);
  const examplePaper = {
    id: example.id,
    nickname: example.nickname,
    year: example.year,
    facets: Object.fromEntries(paperDimensions.filter(({ id }) => id !== "artifact").map(({ id }) => [id, example.facets[id]])),
    // The filter is counted on the papers that carry all of its labels; a paper that leaves one of
    // their dimensions empty, as a conditional one outside its condition, carries none of them.
    found: catalog.papers.filter((entry) => Object.entries(query).every(([id, value]) => (entry.facets[id] ?? []).includes(value))).length,
  };
  return {
    taken: [...Object.values(catalog.synced)].sort().at(-1),
    papers: catalog.papers.length,
    projects: catalog.projects.length,
    papersByYear: tally(catalog.papers, (paper) => paper.year),
    papersByLayer: perLayer(catalog.papers, paperLayer),
    projectsByLayer: perLayer(catalog.projects, projectLayer),
    example: examplePaper,
  };
}

// The committed snapshots, by post id.
export async function readSnapshots() {
  return JSON.parse(await readFile(SNAPSHOT, "utf8"));
}

// The taxonomy's own label for a facet value, in the figure's language.
const labelOf = (dimension, value, lang) => (lang === "zh"
  ? dimension.help.items.find((item) => item.value === value)?.labelZh
  : dimension.options.find((option) => option.value === value)?.label) ?? value;

function papersByYear(snapshot, lang) {
  const zh = lang === "zh";
  const counts = new Map(Object.entries(snapshot.papersByYear).map(([year, n]) => [Number(year), n]).sort(([a], [b]) => a - b));
  const years = [...counts.keys()];
  const top = 96, bottom = 350, left = 72, right = 928, max = Math.ceil(Math.max(...counts.values()) / 100) * 100;
  const step = (right - left) / years.length, bar = 104;
  const parts = [text(32, 54, zh ? "各年份的论文数" : "Research papers per year", { size: 18, weight: 700 })];
  parts.push(text(928, 54, zh ? `共 ${snapshot.papers} 篇` : `${snapshot.papers} papers`, { size: 13.5, fill: C.muted, anchor: "end" }));
  for (let value = 0; value <= max; value += 100) {
    const y = bottom - (value / max) * (bottom - top);
    parts.push(`    <path d="M${left} ${y}H${right}" stroke="${C.line}"/>`);
    parts.push(text(left - 12, y + 4, String(value), { size: 12, fill: C.muted, anchor: "end" }));
  }
  years.forEach((year, index) => {
    const n = counts.get(year);
    const height = (n / max) * (bottom - top);
    const x = left + index * step + (step - bar) / 2;
    parts.push(`    <rect x="${x.toFixed(1)}" y="${(bottom - height).toFixed(1)}" width="${bar}" height="${height.toFixed(1)}" rx="8" fill="${C.accent}"/>`);
    parts.push(text(x + bar / 2, bottom - height - 10, String(n), { size: 16, weight: 700, anchor: "middle" }));
    parts.push(text(x + bar / 2, bottom + 28, String(year), { size: 14, fill: C.body, anchor: "middle" }));
  });
  const description = zh
    ? `按提交年份统计的柱状图：${years.map((year) => `${year} 年 ${counts.get(year)} 篇`).join("，")}。`
    : `A bar chart by submission year: ${years.map((year) => `${counts.get(year)} in ${year}`).join(", ")}.`;
  return svg(lang, 960, 400, zh ? "各年份的论文数" : "Research papers per year", description, parts.join("\n"));
}

function layerBars(snapshot, lang, kind) {
  const zh = lang === "zh";
  const papers = kind === "papers";
  const counts = papers ? snapshot.papersByLayer : snapshot.projectsByLayer;
  const total = papers ? snapshot.papers : snapshot.projects;
  const dimension = papers ? paperLayer : projectLayer;
  const rows = Object.entries(counts)
    .map(([value, n]) => ({ value, n }))
    .sort((a, b) => b.n - a.n || a.value.localeCompare(b.value));
  const noun = papers ? (zh ? "论文" : "papers") : (zh ? "项目" : "projects");
  const title = papers
    ? (zh ? "各看护环节的论文数" : "Research papers by care stage")
    : (zh ? "各看护环节的项目数" : "Open-source projects by care stage");
  const top = 104, pitch = 34, barX = 268, barMax = 600, barHeight = 16, max = rows[0].n;
  const height = top + rows.length * pitch + 20;
  const parts = [
    text(32, 54, title, { size: 18, weight: 700 }),
    text(32, 78, papers
      ? (zh ? "一篇论文可以属于多个环节" : "A paper can carry several stages")
      : (zh ? "一个项目可以跨越多个环节" : "A project can span several stages"), { size: 12.5, fill: C.muted }),
    text(928, 54, zh ? `共 ${total} ${noun}` : `${total} ${noun}`, { size: 13.5, fill: C.muted, anchor: "end" }),
  ];
  rows.forEach(({ value, n }, index) => {
    const y = top + index * pitch;
    const width = (n / max) * barMax;
    parts.push(text(32, y + 13, labelOf(dimension, value, lang), { size: 14, fill: C.body }));
    parts.push(`    <rect x="${barX}" y="${y}" width="${width.toFixed(1)}" height="${barHeight}" rx="5" fill="${C.accent}"/>`);
    parts.push(text(barX + width + 10, y + 13, String(n), { size: 13.5, weight: 700 }));
  });
  const description = zh
    ? `按看护环节排列的${noun}条形图：${rows.map(({ value, n }) => `${labelOf(dimension, value, lang)} ${n}`).join("，")}。一个条目可以计入多个环节。`
    : `A bar chart of ${noun} by care stage: ${rows.map(({ value, n }) => `${n} ${labelOf(dimension, value, lang)}`).join(", ")}. An entry can count under several stages.`;
  return svg(lang, 960, height, title, description, parts.join("\n"));
}

// How the labels on an entry become a filter, using a real paper and the result count of its day.
// The two frames grow when the labels or the address need more room than the six labels and three
// lines they were drawn for; a collection of another topic changes EXAMPLE and nothing else.
// A count in words for the figure's title and description; past twelve, the number itself.
const NUMBER = {
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
  zh: ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"],
};
export const inWords = (lang, number) => NUMBER[lang][number] ?? String(number);
// The address of a filter, broken into lines of at most 40 characters, for the block that shows it:
// each line after the first starts with the & that joins it to the one before.
export function linkLines(query) {
  const lines = [];
  let line = "papers/?";
  for (const [id, value] of query) {
    const part = `${id}=${encodeURIComponent(value)}`;
    if (line.length + part.length + 1 > 40 && line !== "papers/?") { lines.push(line); line = ""; }
    line += line.endsWith("?") ? part : `&${part}`;
  }
  lines.push(line);
  return lines;
}
// How much taller than 500 px the two frames are drawn, so that the last label on the left (one
// line of 49 px each, from y = 172) and the last line of the address on the right (one line of
// 19 px each, from y = 507) keep 12 px inside them. The frames were drawn for six labels and three
// lines: anything within that changes nothing.
export const frameExtra = (labels, lines) => Math.max(0, Math.max(172 + (labels - 1) * 49 + 18, 507 + (lines - 1) * 19) + 12 - (76 + 500));
function readingTheFacets(snapshot, lang) {
  const zh = lang === "zh";
  const L = (en, cn) => (zh ? cn : en);
  const paper = snapshot.example;
  const query = Object.fromEntries(EXAMPLE.query);
  const dimensions = paperDimensions.filter(({ id }) => id !== "artifact");
  const labels = zh ? `${inWords("zh", dimensions.length)}个` : inWords("en", dimensions.length);
  const lines = linkLines(EXAMPLE.query);
  const FRAME_TOP = 76, FRAME_HEIGHT = 500;
  const extra = frameExtra(dimensions.length, lines.length);
  const parts = [
    text(52, 60, L(`A paper carries ${inWords("en", dimensions.length)} labels`, `每篇论文带有${inWords("zh", dimensions.length)}个标签`), { size: 17, weight: 700 }),
    text(528, 60, L("A filter is a set of labels", "筛选就是一组标签"), { size: 17, weight: 700 }),
    box(32, FRAME_TOP, 420, FRAME_HEIGHT + extra, C.canvas, C.line2),
    box(508, FRAME_TOP, 420, FRAME_HEIGHT + extra, C.canvas, C.line2),
    text(52, 110, paper.nickname, { size: 17, weight: 700, fill: C.accentDeep }),
    text(52, 132, zh ? `${paper.year} · arXiv 预印本` : `${paper.year} · arXiv preprint`, { size: 12.5, fill: C.muted }),
  ];
  // A dimension the paper leaves empty, as a conditional one outside its condition, is an empty line.
  dimensions.forEach((dimension, index) => {
    const y = 172 + index * 49;
    parts.push(text(52, y, zh ? dimension.labelZh : dimension.label, { size: 12, fill: C.muted, weight: 600 }));
    parts.push(text(52, y + 18, (paper.facets[dimension.id] ?? []).map((value) => labelOf(dimension, value, lang)).join(" + "), { size: 13.5, weight: 650 }));
  });
  parts.push(arrowRight(464, 496, 300));
  Object.entries(query).forEach(([id, value], index) => {
    const dimension = paperDimensions.find(({ id: dimensionId }) => dimensionId === id);
    parts.push(text(528, 126 + index * 46, `${zh ? dimension.labelZh : dimension.label}: ${labelOf(dimension, value, lang)}`, { size: 13.5, weight: 700, fill: C.accentDeep }));
  });
  const fraction = paper.found / snapshot.papers;
  parts.push(text(528, 372, String(paper.found), { size: 40, weight: 750 }));
  parts.push(text(528 + (String(paper.found).length * 25 + 12), 372, zh ? "篇论文" : "papers", { size: 15, fill: C.body }));
  parts.push(box(528, 392, 380, 10, C.line, C.line, 5));
  parts.push(box(528, 392, Math.max(10, 380 * fraction).toFixed(1), 10, C.accent, C.accent, 5));
  parts.push(text(528, 428, zh ? `占全部 ${snapshot.papers} 篇论文` : `out of ${snapshot.papers} papers`, { size: 12.5, fill: C.muted }));
  parts.push(`    <path d="M528 452H908" stroke="${C.line}"/>`);
  parts.push(text(528, 480, zh ? "同一个筛选可以直接打开：" : "The same filter opens as a link:", { size: 12.5, fill: C.muted }));
  parts.push(block(528, 507, lines, { leading: 19, size: 11.5, fill: C.body, mono: true, weight: 500 }));
  const queryLabels = Object.entries(query).map(([id, value]) => labelOf(paperDimensions.find(({ id: dimensionId }) => dimensionId === id), value, lang)).join(zh ? "、" : ", ");
  return svg(lang, 960, 608 + extra, L("Reading the labels", "读懂标签"), L(`The paper ${paper.nickname} with its ${labels} labels on the left, and on the right the filter ${queryLabels}, which matches ${paper.found} of ${snapshot.papers} papers.`, `左侧是论文 ${paper.nickname} 及其${labels}标签；右侧是「${queryLabels}」这一筛选，匹配 ${snapshot.papers} 篇论文中的 ${paper.found} 篇。`), parts.join("\n"));
}

// Every figure, the post it belongs to, and what it draws from that post's snapshot.
export const figures = [
  { name: "reading-the-facets", post: "understanding-verify", draw: readingTheFacets },
  { name: "papers-by-year", post: "landscape-2026", draw: papersByYear },
  { name: "papers-by-layer", post: "landscape-2026", draw: (snapshot, lang) => layerBars(snapshot, lang, "papers") },
  { name: "projects-by-layer", post: "landscape-2026", draw: (snapshot, lang) => layerBars(snapshot, lang, "projects") },
];

// Draws every figure from its post's snapshot and returns the files whose content differs; `check`
// leaves them as they are, `posts` limits the work to those posts, and `registry` is the list of
// figures to draw (the tests pass one of their own).
export async function generateFigures({ snapshots = undefined, check = false, posts, registry = figures } = {}) {
  snapshots ??= await readSnapshots();
  const report = [];
  await mkdir(OUT, { recursive: true });
  for (const { name, post, draw } of registry) {
    if (posts && !posts.includes(post)) continue;
    // A figure belongs to a post of this website; a post that was removed takes its figures with it.
    if (!blogPosts.some(({ id }) => id === post)) throw new Error(`The figure "${name}" belongs to the post "${post}", which site/src/data/posts.js does not list: remove the figure from the list in this script, or restore the post.`);
    if (!snapshots[post]) throw new Error(`No snapshot for the post "${post}". Take one with: node scripts/generate-figures.mjs --snapshot ${post}`);
    for (const lang of ["en", "zh"]) {
      const file = new URL(`${name}.${lang}.svg`, OUT);
      const generated = draw(snapshots[post], lang);
      let current;
      try { current = await readFile(file, "utf8"); }
      catch (error) { if (error.code !== "ENOENT") throw error; }
      if (current === generated) continue;
      report.push(file.pathname);
      if (!check) await writeFile(file, generated);
    }
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const taking = args[0] === "--snapshot";
  const usage = "Usage: node scripts/generate-figures.mjs [--check | --snapshot <post id>]";
  if ((args.length && args[0] !== "--check" && !taking) || (args[0] === "--check" && args.length > 1) || (taking && args.length !== 2)) throw new Error(usage);
  if (taking) {
    const post = args[1];
    if (!blogPosts.some(({ id }) => id === post)) throw new Error(`There is no post "${post}" among ${blogPosts.map(({ id }) => id).join(", ")}`);
    // Only this post's snapshot is taken again; the other posts keep theirs.
    const snapshots = { ...await readSnapshots(), [post]: takeSnapshot(await loadCatalog()) };
    await writeFile(SNAPSHOT, `${JSON.stringify(snapshots, null, 1)}\n`);
    console.log(`Took the snapshot of ${snapshots[post].taken} for "${post}": ${snapshots[post].papers} papers, ${snapshots[post].projects} projects. Write the post's numbers against it.`);
    for (const file of await generateFigures({ snapshots, posts: [post] })) console.log(`Updated ${file.split("/").at(-1)}`);
  } else {
    const stale = await generateFigures({ check: args[0] === "--check" });
    for (const file of stale) {
      if (args[0] === "--check") console.error(`${file.split("/").at(-1)} is stale. Run: node scripts/generate-figures.mjs`);
      else console.log(`Updated ${file.split("/").at(-1)}`);
    }
    if (args[0] === "--check" && stale.length) process.exitCode = 1;
  }
}
