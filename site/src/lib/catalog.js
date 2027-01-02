// Relations between entries: citations within the collection, code links, similar entries, and
// BibTeX. Pure functions over the merged collections.
import { projectFacets } from "./taxonomy.js";

const newestFirst = (a, b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id);

// The papers an entry cites in the collection, and those that cite it.
export function citationNeighbors(paper, { papers, citationEdges }) {
  const byId = new Map(papers.map((item) => [item.id, item]));
  const lookup = (id) => byId.get(id);
  return {
    references: citationEdges.filter((edge) => edge.source === paper.id).map((edge) => lookup(edge.target)).filter(Boolean).sort(newestFirst),
    citedBy: citationEdges.filter((edge) => edge.target === paper.id).map((edge) => lookup(edge.source)).filter(Boolean).sort(newestFirst),
  };
}

// The code links of a paper (its projects) or of a project (its papers).
export function codeNeighbors(entry, { papers, projects, codeEdges }) {
  const paperById = new Map(papers.map((item) => [item.id, item]));
  const projectById = new Map(projects.map((item) => [item.id, item]));
  if (entry.kind === "paper") {
    return codeEdges.filter((edge) => edge.source === entry.id).map((edge) => projectById.get(edge.target)).filter(Boolean).sort((a, b) => b.stars - a.stars);
  }
  return codeEdges.filter((edge) => edge.target === entry.id).map((edge) => paperById.get(edge.source)).filter(Boolean).sort(newestFirst);
}

// A dimension left empty by a record is undefined in the merged data, so it is read as no labels.
const facetLabels = (entry) => new Set(Object.entries(entry.kind === "project" ? projectFacets(entry) : entry.facets).flatMap(([dimension, values]) => (values ?? []).map((value) => `${dimension}:${value}`)));

// The entries of the same collection whose taxonomy labels overlap most (Jaccard), newest first on ties.
export function similarEntries(entry, entries, limit = 5) {
  const own = facetLabels(entry);
  return entries.filter((other) => other !== entry).map((other) => {
      const labels = facetLabels(other);
      let shared = 0;
      for (const label of own) if (labels.has(label)) shared += 1;
      return { entry: other, score: shared / (own.size + labels.size - shared || 1) };
    }).sort((a, b) => b.score - a.score || newestFirst(a.entry, b.entry)).slice(0, limit).map(({ entry: other }) => other);
}

// A BibTeX record for a paper on arXiv.
export function bibtex(paper) {
  const surname = (paper.authors[0] ?? "anonymous").split(" ").pop().normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase() || "anonymous";
  const word = paper.title.split(/[^A-Za-z]+/).find((part) => part.length > 3)?.toLowerCase() ?? "paper";
  const authors = [...paper.authors, ...(paper.authorCount > paper.authors.length ? ["others"] : [])].join(" and ");
  const fields = [
    ["title", `{${paper.title}}`],
    ["author", authors],
    ["year", paper.published.slice(0, 4)],
    ["eprint", paper.id],
    ["archivePrefix", "arXiv"],
    ["primaryClass", paper.categories[0]],
    ...(paper.status === "accepted" ? [["note", paper.venue]] : []),
    ["url", paper.arxiv],
  ];
  return `@misc{${surname}${paper.published.slice(0, 4)}${word},\n${fields.map(([key, value]) => `  ${key} = {${value}}`).join(",\n")}\n}`;
}

// ---------- graph datasets ----------

// Projects are sized on a log scale so a 200k-star repository is not a thousand times a 1k one.
// The home hero sizes its project circles by the same scale.
export const projectWeight = (project) => Math.log10(project.stars + 10) ** 2 * 3;

const paperNode = (paper, incoming) => ({
  id: paper.id,
  kind: "paper",
  nickname: paper.nickname,
  title: paper.title,
  detail: paper.published,
  weight: incoming.get(paper.id) ?? 0,
  // The global citation count, shown next to the in-collection counts.
  total: paper.citations,
  // The short identifier shown above the inspector title.
  index: `arXiv:${paper.id}`,
  href: paper.href,
  url: paper.arxiv,
});

const projectNode = (project) => ({
  id: project.id,
  kind: "project",
  nickname: project.nickname,
  title: project.title,
  detail: project.published,
  weight: projectWeight(project),
  total: project.stars,
  index: project.repo,
  href: project.href,
  url: project.url,
});

const incomingCount = (edges) => {
  const counts = new Map();
  for (const edge of edges) counts.set(edge.target, (counts.get(edge.target) ?? 0) + 1);
  return counts;
};

// Every paper, with arrows running from a paper to the papers it cites.
export function citationGraph({ papers, citationEdges }) {
  const incoming = incomingCount(citationEdges);
  const ids = new Set(papers.map((paper) => paper.id));
  return {
    nodes: papers.map((paper) => paperNode(paper, incoming)),
    edges: citationEdges.filter((edge) => ids.has(edge.source) && ids.has(edge.target)),
  };
}

// Every project, sized by its stars and joined by nothing: the star landscape of the collection.
export function starGraph({ projects }) {
  return { nodes: projects.map(projectNode), edges: [] };
}

// Only papers and projects joined by an official code release. Papers keep their citation size.
export function codeGraph({ papers, projects, codeEdges, citationEdges }) {
  const incoming = incomingCount(citationEdges);
  const linked = new Set(codeEdges.flatMap((edge) => [edge.source, edge.target]));
  return {
    nodes: [
      ...papers.filter((paper) => linked.has(paper.id)).map((paper) => paperNode(paper, incoming)),
      ...projects.filter((project) => linked.has(project.id)).map(projectNode),
    ],
    edges: codeEdges,
  };
}
