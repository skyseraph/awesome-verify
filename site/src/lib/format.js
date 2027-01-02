// Date, number, and author formatting for cards and detail pages.

const DATE = (locale, options) => (value) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));

export const shortDate = (value, lang) => DATE(lang === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "short", day: "numeric" })(value);
export const longDate = (value, lang) => DATE(lang === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "long", day: "numeric" })(value);

export const compactNumber = (value, lang) => new Intl.NumberFormat(lang === "zh" ? "zh-CN" : "en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
export const fullNumber = (value, lang) => new Intl.NumberFormat(lang === "zh" ? "zh-CN" : "en-US").format(value);

// A long text, such as a repository description, cut at a word boundary and marked with an ellipsis.
export const shorten = (text, max = 110) => (text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`);

// A graph node goes by its short name; a paper without one by the start of its title.
export const nodeName = (node) => node.nickname || shorten(node.title, 36);

// The first few names, then a count of the rest: "A, B, C, et al. (12 authors)".
export function formatAuthors(entry, lang, copy) {
  const shown = entry.authors.slice(0, 8);
  const names = shown.join(", ");
  if (entry.authorCount <= shown.length) return names;
  return lang === "zh" ? `${names} 等（${copy(entry.authorCount)}）` : `${names}, et al. (${copy(entry.authorCount)})`;
}
