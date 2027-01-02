import { useEffect, useMemo, useRef, useState } from "react";
import { citationLayout, codeLayout, starsLayout } from "virtual:graph-layouts";
import { citationNetwork, codeNetwork, papers, projects, starNetwork } from "../data/index.js";
import { appCopy, graphCopy, graphExplorerCopy } from "../i18n.js";
import { PATHS } from "../lib/navigation.js";
import { compactNumber, fullNumber, nodeName } from "../lib/format.js";
import { navigate } from "../lib/router.js";
import NetworkGraph from "./NetworkGraph.jsx";
import PageHead from "./PageHead.jsx";
import { SearchIcon } from "./Icons.jsx";

// Nodes are tinted by age within their kind: light for old, dark for recent.
function ageColor(node, hue) {
  const time = new Date(`${node.detail}T00:00:00Z`).getTime();
  // A node without a usable date, on a ramp without an anchor, takes the tint of the oldest entry.
  const ratio = Number.isFinite(time) && Number.isFinite(OLDEST) ? (time - OLDEST) / (NEWEST - OLDEST || 1) : 0;
  return `hsl(${hue} 72% ${Math.round(76 - Math.min(Math.max(ratio, 0), 1) * 32)}%)`;
}
const oldest = (entries) => Math.min(...entries.map((entry) => new Date(`${entry.published}T00:00:00Z`).getTime()));
// The oldest paper anchors the ramp. A collection that starts with projects and no paper yet
// falls back to its oldest project: without an anchor the lightness is NaN and the nodes turn out
// black.
const oldestPaper = oldest(papers);
const OLDEST = Number.isFinite(oldestPaper) ? oldestPaper : oldest(projects);
const NEWEST = Date.now();
const PAPER_HUE = 238;
const PROJECT_HUE = 32;

const DATASETS = {
  citations: {
    path: PATHS.graph,
    network: citationNetwork,
    layout: citationLayout,
    colorOf: (node) => ageColor(node, PAPER_HUE),
    legend: "citations",
  },
  code: {
    path: PATHS.code,
    layout: codeLayout,
    network: codeNetwork,
    colorOf: (node) => ageColor(node, node.kind === "paper" ? PAPER_HUE : PROJECT_HUE),
    legend: "code",
  },
  // Every project by itself, sized by stars and joined by nothing; the inspector still names the
  // papers that link to a project, read from the code-link graph.
  stars: {
    path: PATHS.stars,
    layout: starsLayout,
    network: starNetwork,
    colorOf: (node) => ageColor(node, PROJECT_HUE),
    legend: "stars",
  },
};

// The path picks the graph (graph/, graph/code/, or graph/stars/), and ?node=<id> opens it focused on one entry.
export default function GraphPage({ lang, graph = "citations", focusId }) {
  const [query, setQuery] = useState("");
  const [resultsOpen, setResultsOpen] = useState(false);
  const [activeResult, setActiveResult] = useState(0);
  const [focusRequest, setFocusRequest] = useState(null);
  const sequence = useRef(0);
  const copy = graphExplorerCopy[lang];
  const text = graphCopy[lang];
  const dataset = DATASETS[graph];
  const { network } = dataset;
  const nodeById = useMemo(() => new Map(network.nodes.map((node) => [node.id, node])), [network]);
  const paperCount = network.nodes.filter((node) => node.kind === "paper").length;
  const projectCount = network.nodes.length - paperCount;

  useEffect(() => {
    setQuery("");
    setResultsOpen(false);
    setActiveResult(0);
    setFocusRequest(null);
    if (focusId && nodeById.has(focusId)) focusNode(nodeById.get(focusId));
  }, [graph, focusId]);

  const matches = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return network.nodes.filter((node) => {
      const text = `${node.id} ${node.nickname} ${node.title} ${node.index}`.toLowerCase();
      return words.every((word) => text.includes(word));
    }).slice(0, 8);
  }, [network, query]);

  const focusNode = (node) => {
    sequence.current += 1;
    setQuery(nodeName(node));
    setResultsOpen(false);
    setActiveResult(0);
    // The graph is part of the request, so one made on the other graph is never carried over.
    setFocusRequest({ id: node.id, sequence: sequence.current, graph });
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown" && matches.length > 0) {
      event.preventDefault();
      setResultsOpen(true);
      setActiveResult((current) => (current + 1) % matches.length);
    } else if (event.key === "ArrowUp" && matches.length > 0) {
      event.preventDefault();
      setResultsOpen(true);
      setActiveResult((current) => (current - 1 + matches.length) % matches.length);
    } else if (event.key === "Enter" && resultsOpen && matches[activeResult]) {
      event.preventDefault();
      focusNode(matches[activeResult]);
    } else if (event.key === "Escape") {
      setResultsOpen(false);
    }
  };

  // How the inspector describes a node: its links inside the collection and its global count.
  // The star landscape carries no edges of its own, so its links are read from the code-link graph.
  const isStars = graph === "stars";
  const edgeSource = isStars ? codeNetwork : network;
  const codeNodesById = useMemo(() => new Map(codeNetwork.nodes.map((node) => [node.id, node])), [codeNetwork]);
  const outgoing = (node) => edgeSource.edges.filter((edge) => edge.source === node.id);
  const incoming = (node) => edgeSource.edges.filter((edge) => edge.target === node.id);
  const isCitations = graph === "citations";
  // Citations come from OpenAlex; a link from a paper to its code repository was curated here.
  const neighbor = (edge, key) => ({ node: (isStars ? codeNodesById : nodeById).get(edge[key]), note: isCitations ? text.source : text.curated });
  const withNodes = (items) => items.filter((item) => item.node);
  const relationsOf = isCitations
    ? (node) => [
        { title: text.references, empty: text.noReferences, items: withNodes(outgoing(node).map((edge) => neighbor(edge, "target"))) },
        { title: text.citedBy, empty: text.noCitations, items: withNodes(incoming(node).map((edge) => neighbor(edge, "source"))) },
      ]
    : isStars
      ? (node) => [
          { title: text.papers, empty: text.noCitations, items: withNodes(incoming(node).map((edge) => neighbor(edge, "source"))) },
        ]
      : (node) => [node.kind === "paper"
        ? { title: text.code, empty: text.noReferences, items: withNodes(outgoing(node).map((edge) => neighbor(edge, "target"))) }
        : { title: text.papers, empty: text.noCitations, items: withNodes(incoming(node).map((edge) => neighbor(edge, "source"))) }];
  // A metric label is a function of its count: the value stands apart, and English reads one in the singular.
  const metricsOf = isCitations
    ? (node) => [
        { value: incoming(node).length, label: text.citedByCorpus },
        { value: outgoing(node).length, label: text.referencesInCorpus(outgoing(node).length) },
        { value: compactNumber(node.total, lang), label: text.totalCitations(node.total) },
      ]
    : (node) => (!isStars && node.kind === "paper"
      ? [
          { value: outgoing(node).length, label: text.code },
          { value: incoming(node).length, label: text.citedByCorpus },
          { value: compactNumber(node.total, lang), label: text.totalCitations(node.total) },
        ]
      : [
          { value: incoming(node).length, label: incoming(node).length === 1 ? text.paper : text.papers },
          { value: compactNumber(node.total, lang), label: text.stars(node.total) },
        ]);
  // The accessible name of a node: its name and what it links to inside the collection.
  const labelOf = isCitations
    ? (node) => `${nodeName(node)}, ${incoming(node).length} ${text.citedByCorpus}`
    : (node) => `${nodeName(node)}, ${node.kind === "paper" ? text.papers : text.projects}`;
  const shown = { nodes: fullNumber(network.nodes.length, lang), edges: fullNumber(network.edges.length, lang), papers: fullNumber(paperCount, lang), projects: fullNumber(projectCount, lang) };
  const labels = {
    ...text,
    title: text.title[graph],
    networkLabel: () => (isCitations ? text.networkLabel(shown.nodes, shown.edges) : isStars ? text.starsNetworkLabel(shown.projects) : text.codeNetworkLabel(shown.papers, shown.projects, shown.edges)),
  };
  const intro = isCitations ? text.pageIntro(shown.nodes, shown.edges) : isStars ? text.starsPageIntro(shown.projects) : text.codePageIntro(shown.papers, shown.projects, shown.edges);
  const legend = (
    <div className="graph-legend">
      <div><span>{text.older}</span><i className="date-ramp" /><span>{text.newer}</span></div>
      <div><i className="size-dot small" /><i className="size-dot large" /><span>{text.legend[dataset.legend]}</span></div>
      {/* The star landscape draws no arrows, so it has no arrow to explain. */}
      {graph !== "stars" && <div><i className="arrow-line" /><span>{isCitations ? text.cites : text.code}</span></div>}
    </div>
  );

  return (
    <>
      <PageHead title={appCopy[lang].tabs.graph} description={intro}>
        <div className="graph-toolbar">
          <div className="graph-dataset-switch" role="tablist" aria-label={copy.datasetLabel}>
            {Object.entries(DATASETS).map(([name, item]) => (
              <button type="button" role="tab" aria-selected={graph === name} className={graph === name ? "is-active" : ""} onClick={() => navigate(item.path, { replace: true })} key={name}>
                {appCopy[lang].graphs[name]}
              </button>
            ))}
          </div>
          <div className="graph-node-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setResultsOpen(false); }}>
            <label htmlFor="graph-node-query">{copy.searchLabel}</label>
            <div className="graph-node-search-field">
              <SearchIcon />
              <input
                id="graph-node-query"
                type="search"
                value={query}
                placeholder={copy.searchPlaceholder}
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={resultsOpen && query.trim() !== ""}
                aria-controls="graph-node-results"
                aria-activedescendant={resultsOpen && matches[activeResult] ? `graph-result-${matches[activeResult].id}` : undefined}
                onFocus={() => setResultsOpen(true)}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setResultsOpen(true);
                  setActiveResult(0);
                }}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
            {resultsOpen && query.trim() !== "" && (
              <div id="graph-node-results" className="graph-search-results" role="listbox">
                {matches.length === 0 ? (
                  <p>{copy.noResults}</p>
                ) : matches.map((node, index) => (
                  <button
                    id={`graph-result-${node.id}`}
                    type="button"
                    role="option"
                    aria-selected={index === activeResult}
                    className={index === activeResult ? "is-active" : ""}
                    onMouseEnter={() => setActiveResult(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => focusNode(node)}
                    key={node.id}
                  >
                    {node.nickname && <span>{node.nickname}</span>}
                    <strong>{node.title}</strong>
                    <small>{node.index}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </PageHead>
      <NetworkGraph
        key={graph}
        network={network}
        layout={dataset.layout}
        copy={labels}
        colorOf={dataset.colorOf}
        metricsOf={metricsOf}
        relationsOf={relationsOf}
        labelOf={labelOf}
        focusRequest={focusRequest?.graph === graph ? focusRequest : null}
        legend={legend}
        edgesExpected={graph !== "stars"}
      />
    </>
  );
}
