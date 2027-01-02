// The collections as the site sees them. Curated notes and synced metadata live in /data.
import arxiv from "../../../data/meta/arxiv.json";
import blogFeed from "../../../data/blog.json";
import citations from "../../../data/meta/citations.json";
import github from "../../../data/meta/github.json";
import paperNotes from "../../../data/papers.json";
import projectNotes from "../../../data/projects.json";
import { assemble } from "../lib/assemble.js";

const catalog = assemble({ paperNotes, projectNotes, arxiv, citations, github });

export const papers = catalog.papers;
export const projects = catalog.projects;
export const entries = catalog.entries;
export const citationEdges = catalog.citationEdges;
export const codeEdges = catalog.codeEdges;
export const citationNetwork = catalog.citationNetwork;
export const codeNetwork = catalog.codeNetwork;
export const starNetwork = catalog.starNetwork;
export const paperFilterDimensions = catalog.paperFilterDimensions;
export const projectFilterDimensions = catalog.projectFilterDimensions;
export const synced = catalog.synced;

// The posts of the author's blog that carry the collection's tag, see scripts/sync-blog.mjs.
export { blogFeed };
