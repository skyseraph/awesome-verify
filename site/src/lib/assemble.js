// Puts the merged collections, their graphs, and their filter dimensions together. The site and
// the Node scripts both call this with the JSON they loaded their own way.
import { paperDimensions, projectDimensions } from "../../../data/taxonomy.js";
import { codeGraph, citationGraph, starGraph } from "./catalog.js";
import { codeEdges as linkCode, mergePapers, mergeProjects } from "./merge.js";
import { detailPath } from "./navigation.js";

// Every entry carries the path of its detail page.
const withPaths = (entries, collection) => entries.map((entry) => ({ ...entry, href: detailPath(collection, entry.id) }));

export function assemble({ paperNotes, projectNotes, arxiv, citations, github }) {
  const papers = withPaths(mergePapers(paperNotes, arxiv, citations), "papers");
  const projects = withPaths(mergeProjects(projectNotes, github), "projects");
  const paperIds = new Set(papers.map((paper) => paper.id));
  const citationEdges = citations.edges.filter((edge) => paperIds.has(edge.source) && paperIds.has(edge.target));
  const codeEdges = linkCode(papers, projects);
  return {
    papers,
    projects,
    entries: [...papers, ...projects],
    citationEdges,
    codeEdges,
    citationNetwork: citationGraph({ papers, citationEdges }),
    codeNetwork: codeGraph({ papers, projects, codeEdges, citationEdges }),
    starNetwork: starGraph({ projects }),
    paperFilterDimensions: paperDimensions,
    projectFilterDimensions: projectDimensions,
    synced: { arxiv: arxiv.synced, github: github.synced, citations: citations.synced },
  };
}
