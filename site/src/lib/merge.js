// Merges curated notes with synced metadata into the collections that the site, the README, and
// the tests share. Pure functions only: nothing here reads files, so Node and Vite use them alike.

const ARXIV = "https://arxiv.org";
export const PREPRINT = { venue: "arXiv preprint", status: "preprint" };

// Conferences and journals that name themselves in arXiv journal references.
const REFERENCED = [
  [/\bICLR\b/, "ICLR"],
  [/\bNeurIPS\b/, "NeurIPS"],
  [/\bICML\b/, "ICML"],
  [/\bICSE\b/, "ICSE"],
  [/\bFSE\b|European Software Engineering Conference/, "FSE"],
  [/\bASE\b/, "ASE"],
  [/\bISSTA\b/, "ISSTA"],
  [/\bEMNLP\b/, "EMNLP"],
  [/\bNAACL\b/, "NAACL"],
  [/\bCOLING\b/, "COLING"],
  [/\bACL\b/, "ACL"],
  [/\bCVPR\b/, "CVPR"],
  [/\bICCV\b/, "ICCV"],
  [/\bECCV\b/, "ECCV"],
  [/\bAAAI\b/, "AAAI"],
  [/\bIJCAI\b/, "IJCAI"],
  [/\bKDD\b/, "KDD"],
  [/\bCHI\b/, "CHI"],
  [/\bUIST\b/, "UIST"],
  [/\bCSCW\b/, "CSCW"],
  [/\bPLDI\b/, "PLDI"],
  [/\bOOPSLA\b/, "OOPSLA"],
  [/\bUSENIX Security\b/, "USENIX Security"],
  [/\bNDSS\b/, "NDSS"],
  [/\bCCS\b/, "CCS"],
  [/\bSOSP\b/, "SOSP"],
  [/\bOSDI\b/, "OSDI"],
  [/\bSANER\b/, "SANER"],
  [/\bICSME\b/, "ICSME"],
  [/\bESEM\b/, "ESEM"],
  [/\bICPC\b/, "ICPC"],
  [/\bMSR\b/, "MSR"],
  [/\bTOSEM\b/, "TOSEM"],
  [/\bTSE\b/, "TSE"],
  [/\bJMLR\b/, "JMLR"],
  [/\bTMLR\b/, "TMLR"],
  [/\bTACL\b/, "TACL"],
  [/\bVL\/HCC\b|\bVL HCC\b/, "VL/HCC"],
];

// A note may record the venue where the paper was read. Otherwise only a journal reference counts:
// an arXiv comment alone often names a venue a paper was merely submitted to.
export function publication(note, meta) {
  if (note.venue) return { venue: note.venue, status: "accepted" };
  const reference = meta.journalRef ?? "";
  const matched = REFERENCED.find(([pattern]) => pattern.test(reference));
  if (!matched) return PREPRINT;
  const year = reference.match(/(?:19|20)\d{2}/)?.[0] ?? meta.published.slice(0, 4);
  return { venue: `${matched[1]} ${year}`, status: "accepted" };
}

// arXiv abstracts keep their LaTeX math between dollars. A short formula is shown as plain text;
// a longer span between two dollar signs is left alone, as is a dollar that is escaped as currency.
const MATH_SPAN = /\$([^$\n]{1,60})\$/g;
const plainFormula = (formula) => formula
  .replace(/\\(?:textbf|mathrm|text|mathbf|emph|textit)\{([^{}]*)\}/g, "$1")
  .replace(/\\times\b/g, "×")
  .replace(/\\pm\b/g, "±")
  .replace(/\\le\b/g, "≤")
  .replace(/\\ge\b/g, "≥")
  .replace(/\\\%/g, "%")
  .replace(/[{}]/g, "")
  .trim();

export const plainAbstract = (text) => text.replace(/\\\$/g, "\u0000").replace(MATH_SPAN, (_, formula) => plainFormula(formula)).replace(/\u0000/g, "$");

export function mergePapers(notes, arxiv, citations) {
  const counts = citations?.counts ?? {};
  return notes.map((note) => {
    const meta = arxiv.papers[note.id];
    if (!meta) throw new Error(`No arXiv metadata for paper ${note.id}`);
    const { venue, status } = publication(note, meta);
    return {
      kind: "paper",
      collection: "papers",
      id: note.id,
      nickname: note.nickname ?? "",
      title: meta.title,
      authors: meta.authors,
      authorCount: meta.authors.length,
      published: meta.published,
      year: Number(meta.published.slice(0, 4)),
      updated: meta.updated,
      venue,
      status,
      added: note.added,
      summary: note.summary,
      summaryZh: note.summaryZh,
      abstract: plainAbstract(meta.abstract),
      comment: meta.comment,
      facets: { ...note.facets, artifact: note.code?.length ? ["Code"] : [] },
      code: note.code ?? [],
      citations: counts[note.id] ?? 0,
      arxiv: `${ARXIV}/abs/${note.id}`,
      pdf: `${ARXIV}/pdf/${note.id}`,
      categories: meta.categories,
    };
  });
}

export function mergeProjects(notes, github) {
  return notes.map((note) => {
    const meta = github.repos[note.repo];
    if (!meta) throw new Error(`No GitHub metadata for project ${note.repo}`);
    // GitHub shows no description for some repositories; a curated tagline or the name stands in.
    const description = meta.description?.trim() || note.tagline || note.name;
    // A few repositories still declare their homepage with http://; the site links the HTTPS address.
    const homepage = meta.homepage?.replace(/^http:\/\//i, "https://") || null;
    // A note without a docs field shows the repository homepage; an explicit null shows no link.
    const docs = note.docs === undefined ? homepage : note.docs || null;
    return {
      kind: "project",
      collection: "projects",
      id: note.id,
      nickname: note.name,
      title: description,
      repo: note.repo,
      maintainers: note.repo.split("/")[0],
      added: note.added,
      published: meta.release?.published ?? meta.created,
      year: Number(meta.created.slice(0, 4)),
      version: meta.release?.tag ?? null,
      summary: note.summary,
      summaryZh: note.summaryZh,
      facets: note.facets,
      license: meta.license,
      language: meta.language,
      stars: meta.stars,
      forks: meta.forks,
      topics: meta.topics,
      created: meta.created,
      pushed: meta.pushed,
      paper: note.paper ?? null,
      url: `https://github.com/${note.repo}`,
      docs,
    };
  });
}

// Links from a paper to the projects that host its official code.
export function codeEdges(papers, projects) {
  const byRepo = new Map(projects.map((project) => [project.repo.toLowerCase(), project.id]));
  const edges = [];
  for (const paper of papers) {
    for (const url of paper.code) {
      const repo = url.match(/^https:\/\/github\.com\/([^/]+\/[^/?#]+)/i)?.[1];
      const project = repo && byRepo.get(repo.toLowerCase());
      if (project) edges.push({ source: paper.id, target: project, verifiedBy: "curated" });
    }
  }
  // A project may name the paper that introduced it.
  const paperIds = new Set(papers.map((paper) => paper.id));
  for (const project of projects) {
    if (project.paper && paperIds.has(project.paper) && !edges.some((edge) => edge.source === project.paper && edge.target === project.id)) {
      edges.push({ source: project.paper, target: project.id, verifiedBy: "curated" });
    }
  }
  return edges;
}
