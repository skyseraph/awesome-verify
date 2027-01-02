import { useEffect, useState } from "react";
import { citationEdges, citationNetwork, codeEdges, codeNetwork, entries, paperFilterDimensions, papers, projects } from "../data/index.js";
import { appCopy, detailCopy, paperCardCopy, profileCopy, projectCardCopy } from "../i18n.js";
import { bibtex, citationNeighbors, codeNeighbors, similarEntries } from "../lib/catalog.js";
import { compactNumber, formatAuthors, fullNumber, longDate } from "../lib/format.js";
import { PATHS, filterPath, graphPath } from "../lib/navigation.js";
import { SITE_NAME } from "../lib/site.js";
import { localizeDimensions, ORGANIZING, organizingOf, projectDimensionsFor, projectFacets } from "../lib/taxonomy.js";
import { entryTitle } from "../lib/staticPages.js";
import TaxonomyProfile from "./TaxonomyProfile.jsx";
import { CiteIcon, CodeIcon, ExternalIcon, GraphIcon, LinkIcon, PaperIcon, WebPageIcon } from "./Icons.jsx";

// Long relation lists, such as the papers citing SWE-bench, start collapsed to this many entries.
const PREVIEW = 8;
const CATALOG = { papers, projects, citationEdges, codeEdges };
// The graph page focuses an entry only where its graph has a node for the entry: the citation graph
// has every paper, the paper–project graph only the entries that a code link joins.
const GRAPH_NODES = { citations: new Set(citationNetwork.nodes.map((node) => node.id)), code: new Set(codeNetwork.nodes.map((node) => node.id)) };
const findEntry = (collection, id) => entries.find((entry) => entry.collection === collection && entry.id === id) ?? null;
const dimensionsFor = (entry, lang) => localizeDimensions(entry.kind === "paper" ? paperFilterDimensions : projectDimensionsFor([entry]), lang);

// Each layer tag opens the collection filtered by that layer.
function LayerTags({ entry, lang }) {
  const layer = organizingOf(dimensionsFor(entry, lang));
  return entry.facets[ORGANIZING].map((value) => {
    const label = layer.options.find((option) => option.value === value)?.label ?? value;
    return <a className="tag" href={filterPath(entry.collection, ORGANIZING, value)} key={value}>{label}</a>;
  });
}

// The BibTeX record, with a copy button that confirms for a moment.
function BibtexBlock({ record, copy }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div className="detail-bibtex">
      <pre>{record}</pre>
      <button type="button" onClick={() => navigator.clipboard.writeText(record).then(() => setCopied(true))}>
        {copied ? copy.copied : copy.copyBibtex}
      </button>
    </div>
  );
}

// Every action is the same pill with an icon; links that leave the site end with an arrow.
function Actions({ actions, record, copy, graph, focusId }) {
  const [showBibtex, setShowBibtex] = useState(false);
  return (
    <>
      <div className="detail-actions">
        {actions.map(({ label, href, Icon, primary }) => (
          <a className={`detail-link${primary ? " is-primary" : ""}`} href={href} target="_blank" rel="noreferrer" key={href}>
            <Icon />
            <span>{label}</span>
            <ExternalIcon />
          </a>
        ))}
        {record && (
          <button className="detail-link" type="button" aria-expanded={showBibtex} onClick={() => setShowBibtex((value) => !value)}>
            <CiteIcon />
            <span>{copy.bibtex}</span>
          </button>
        )}
        {graph && (
          <a className="detail-link" href={graphPath(graph, focusId)}>
            <GraphIcon />
            <span>{graph === "citations" ? copy.graph : copy.codeGraph}</span>
          </a>
        )}
      </div>
      {showBibtex && record && <BibtexBlock record={record} copy={copy} />}
    </>
  );
}

function RelationList({ title, items, copy }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, PREVIEW);
  return (
    <section className="detail-related">
      <h2>{title}<span>{items.length}</span></h2>
      {items.length === 0 ? <p className="detail-empty">{copy.noCitations}</p> : (
        <ul>
          {shown.map((item) => (
            <li key={item.id}>
              <a href={item.href}>
                {item.nickname ? <b>{item.nickname}</b> : null}
                <span>{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {items.length > PREVIEW && (
        <button className="abstract-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          {expanded ? copy.showFewer : copy.showAll(items.length)}
        </button>
      )}
    </section>
  );
}

// Repository facts as a definition list: label, value pairs from the last sync.
function Facts({ project, lang, meta }) {
  // The two dates close the list; they wrap where the column is narrow (see styles.css, `.is-date`).
  const rows = [
    [meta.repository, project.repo],
    [meta.license, project.license ?? meta.noLicense],
    [meta.language, project.language ?? "—"],
    [meta.stars(""), compactNumber(project.stars, lang)],
    [meta.latestRelease, project.version ?? "—"],
    [meta.created, longDate(project.created, lang), "is-date"],
    [meta.lastPush, longDate(project.pushed, lang), "is-date"],
  ];
  return (
    <dl className="detail-facts">
      {rows.map(([label, value, className]) => (
        // The whole value stays available when a long one is cut with an ellipsis.
        <div className={className} key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>
      ))}
    </dl>
  );
}

function Head({ entry, lang, copy, meta, paper }) {
  const card = paperCardCopy[lang];
  const onPaper = entry.kind === "paper";
  return (
    <header className="detail-head">
      <div className="detail-meta">
        {/* A project's name is its heading, so the short-name chip is for papers only. */}
        {onPaper && entry.nickname && <span className="paper-nick">{entry.nickname}</span>}
        {onPaper
          ? <span className={`status-chip is-${entry.status}`}>{entry.status === "accepted" ? copy.accepted : copy.preprint}</span>
          : <span className="status-chip is-project">{entry.license ?? meta.noLicense}</span>}
        {onPaper
          ? <>
              <span>{entry.venue}</span>
              <span>{meta.firstPosted} {longDate(entry.published, lang)}</span>
              <span>arXiv:{entry.id}</span>
              <span>{meta.citations(fullNumber(entry.citations, lang))}</span>
            </>
          : <>
              {entry.language && <span>{entry.language}</span>}
              <span>{meta.stars(compactNumber(entry.stars, lang))}</span>
              {entry.version && <span>{meta.latestRelease} {entry.version}</span>}
              <span>{meta.created} {longDate(entry.created, lang)}</span>
              <span>{meta.lastPush} {longDate(entry.pushed, lang)}</span>
            </>}
      </div>
      <h1>{onPaper ? entry.title : entry.nickname}</h1>
      {/* A project's title is its repository description, which reads better under the name. */}
      {!onPaper && entry.title !== entry.nickname && <p className="detail-lede">{entry.title}</p>}
      {onPaper
        ? <p className="detail-authors">{formatAuthors(entry, lang, card.authors)}</p>
        : <p className="detail-authors"><strong>{meta.maintainers}</strong> {entry.maintainers}</p>}
      <div className="detail-tags">
        <LayerTags entry={entry} lang={lang} />
      </div>
    </header>
  );
}

export default function DetailPage({ collection, id, lang }) {
  const entry = findEntry(collection, id);
  const projectCopy = projectCardCopy[lang];
  const copy = { ...detailCopy[lang], accepted: paperCardCopy[lang].accepted, preprint: paperCardCopy[lang].preprint };
  const meta = profileCopy[lang];
  const listLabel = appCopy[lang].tabs[collection];

  useEffect(() => {
    if (!entry) return undefined;
    document.title = `${entryTitle(entry)} — ${SITE_NAME}`;
    return () => { document.title = appCopy[lang].pageTitle; };
  }, [entry, lang]);

  const back = <a className="detail-back" href={PATHS[collection]}>← {listLabel}</a>;
  if (!entry) {
    return <article className="detail">{back}<p className="detail-empty">{copy.notFound}</p></article>;
  }

  const onPaper = entry.kind === "paper";
  // The paper that introduced a project, when the project names one in the collection.
  const paper = onPaper ? entry : papers.find((item) => item.id === entry.paper) ?? null;
  const code = codeNeighbors(entry, CATALOG);
  const graph = onPaper ? "citations" : "code";
  const actions = onPaper
    ? [
        { label: "arXiv", href: entry.arxiv, Icon: WebPageIcon, primary: true },
        { label: "PDF", href: entry.pdf, Icon: PaperIcon },
        ...entry.code.map((href, index) => ({ label: index === 0 ? copy.code : new URL(href).pathname.replace(/^\//, ""), href, Icon: CodeIcon })),
      ]
    : [
        { label: "GitHub", href: entry.url, Icon: CodeIcon, primary: true },
        { label: projectCopy.docs, href: entry.docs, Icon: LinkIcon },
        { label: copy.paper, href: paper?.arxiv, Icon: PaperIcon },
      ].filter((action) => action.href);
  const side = onPaper
    ? [
        [copy.references, citationNeighbors(entry, CATALOG).references],
        [copy.citedBy, citationNeighbors(entry, CATALOG).citedBy],
        [copy.code, code],
        [copy.similar.papers, similarEntries(entry, papers)],
      ]
    : [
        [copy.papers, code],
        [copy.similar.projects, similarEntries(entry, projects)],
      ];

  return (
    <article className="detail">
      {back}
      <Head entry={entry} lang={lang} copy={copy} meta={meta} paper={paper} />
      {/* A project that no paper in the collection links to has no node in the paper–project graph, so this page offers no link to the graph. */}
      <Actions actions={actions} record={paper && bibtex(paper)} copy={copy} graph={GRAPH_NODES[graph].has(entry.id) ? graph : null} focusId={entry.id} />
      <div className="detail-grid">
        <div className="detail-main">
          <section>
            <h2>{copy.summary}</h2>
            <p className="detail-summary" lang={lang}>{lang === "zh" ? entry.summaryZh : entry.summary}</p>
          </section>
          {onPaper && (
            <section>
              <h2>{copy.abstract}</h2>
              <p className="detail-abstract">{entry.abstract}</p>
            </section>
          )}
          {!onPaper && entry.topics.length > 0 && (
            <section>
              <h2>{copy.topics}</h2>
              <div className="detail-tags">{entry.topics.map((topic) => <span className="tag" key={topic}>{topic}</span>)}</div>
            </section>
          )}
          <section>
            <h2>{copy.profile}</h2>
            <TaxonomyProfile entry={entry} dimensions={dimensionsFor(entry, lang)} facetsOf={onPaper ? (item) => item.facets : projectFacets} lang={lang} label={copy.profile} />
          </section>
        </div>
        <aside className="detail-side">
          {!onPaper && <Facts project={entry} lang={lang} meta={meta} />}
          {side.map(([title, items]) => <RelationList title={title} items={items} copy={copy} key={title} />)}
        </aside>
      </div>
    </article>
  );
}
