import { useEffect, useMemo, useState } from "react";
import { papers, paperFilterDimensions, projects } from "../data/index.js";
import { appCopy, papersCopy, projectsCopy } from "../i18n.js";
import { PATHS } from "../lib/navigation.js";
import { navigate } from "../lib/router.js";
import { localizeDimensions, projectDimensionsFor, projectFacets } from "../lib/taxonomy.js";
import { PaperCard, ProjectCard } from "./Cards.jsx";
import { FacetSidebar, ResultsBar, SearchField, activeFilterPills } from "./FilterBar.jsx";
import PageHead from "./PageHead.jsx";

// What differs between the two lists; everything else is shared.
const LISTS = {
  papers: {
    entries: papers,
    dimensions: () => paperFilterDimensions,
    facetsOf: (entry) => entry.facets,
    copy: papersCopy,
    Card: PaperCard,
    searchText: (entry) => [entry.id, entry.title, entry.nickname, entry.venue, entry.summary, entry.summaryZh, ...entry.authors].join(" "),
    yearOf: (entry) => entry.year,
    sorts: {
      newest: (a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title),
      cited: (a, b) => b.citations - a.citations || b.published.localeCompare(a.published),
    },
    sortOptions: ["newest", "cited"],
    placeholder: (copy) => copy.searchPlaceholder,
    range: (copy) => ({ label: copy.publicationYear, help: copy.yearHelp }),
    path: "papers",
  },
  projects: {
    entries: projects,
    dimensions: (entries) => projectDimensionsFor(entries),
    facetsOf: projectFacets,
    copy: projectsCopy,
    Card: ProjectCard,
    searchText: (entry) => [entry.id, entry.repo, entry.nickname, entry.title, entry.summary, entry.summaryZh, entry.maintainers, entry.language, ...entry.topics].join(" "),
    yearOf: (entry) => Number(entry.created.slice(0, 4)),
    sorts: {
      stars: (a, b) => b.stars - a.stars || a.nickname.localeCompare(b.nickname),
      newest: (a, b) => b.created.localeCompare(a.created) || a.nickname.localeCompare(b.nickname),
      updated: (a, b) => b.pushed.localeCompare(a.pushed) || b.stars - a.stars,
    },
    sortOptions: ["stars", "newest", "updated"],
    placeholder: (copy) => copy.projectSearchPlaceholder,
    range: (copy) => ({ label: copy.createdYear, help: copy.createdHelp }),
    path: "projects",
  },
};

const initialSelections = (dimensions) => Object.fromEntries(dimensions.map(({ id }) => [id, []]));
// Cards are shown this many at a time; the rest follow on request, so a long list stays quick.
const PAGE = 50;

export default function CatalogPage({ collection, lang, search = "" }) {
  const list = LISTS[collection];
  const copy = list.copy[lang];
  // The base dimensions; project license and language options come from the data.
  const baseDimensions = useMemo(() => list.dimensions(list.entries), [list]);
  const dimensions = useMemo(() => localizeDimensions(baseDimensions, lang), [baseDimensions, lang]);
  const years = list.entries.map(list.yearOf);
  const bounds = useMemo(() => [Math.min(...years), Math.max(...years)], [list]);
  const [selections, setSelections] = useState(() => initialSelections(baseDimensions));
  const [yearRange, setYearRange] = useState(bounds);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState(list.sortOptions[0]);
  const [limit, setLimit] = useState(PAGE);
  // A new filter, search, or order starts again from the first cards.
  useEffect(() => setLimit(PAGE), [selections, yearRange, query, sortBy]);

  // A link such as projects/?layer=Orchestrator, from a detail page, opens the list with only that
  // filter. The address then drops the query, so later filter changes are not misdescribed by it.
  useEffect(() => {
    const params = new URLSearchParams(search);
    const requested = baseDimensions.filter(({ id }) => params.has(id));
    if (requested.length === 0) return;
    setSelections({
      ...initialSelections(baseDimensions),
      ...Object.fromEntries(requested.map(({ id }) => [id, params.getAll(id).filter((value) => dimensions.find((item) => item.id === id)?.options.some((option) => option.value === value))])),
    });
    setYearRange(bounds);
    setQuery("");
    navigate(PATHS[collection], { replace: true });
  }, [search]);

  const facetCounts = useMemo(() => {
    const counts = {};
    for (const { id } of dimensions) {
      const values = new Map();
      for (const entry of list.entries) for (const value of list.facetsOf(entry)[id] ?? []) values.set(value, (values.get(value) ?? 0) + 1);
      counts[id] = Object.fromEntries(values);
    }
    return counts;
  }, [dimensions, list]);

  // Search matches either language's summary and either language's facet labels.
  const searchTexts = useMemo(() => {
    const labels = (entry) => Object.entries(list.facetsOf(entry)).flatMap(([id, values]) => values.map((value) => {
      const dimension = dimensions.find((item) => item.id === id);
      return dimension?.options.find((option) => option.value === value)?.label ?? value;
    }));
    return new Map(list.entries.map((entry) => [entry.id, `${list.searchText(entry)} ${labels(entry)}`.toLowerCase()]));
  }, [dimensions, list]);

  const visible = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return list.entries.filter((entry) => dimensions.every(({ id }) => {
      const selected = selections[id];
      return selected.length === 0 || selected.some((value) => list.facetsOf(entry)[id]?.includes(value));
    })).filter((entry) => {
      const year = list.yearOf(entry);
      return year >= yearRange[0] && year <= yearRange[1];
    }).filter((entry) => {
      const text = searchTexts.get(entry.id);
      return words.every((word) => text.includes(word));
    }).sort(list.sorts[sortBy]);
  }, [list, dimensions, selections, yearRange, query, sortBy, searchTexts]);

  const toggle = (dimensionId, value) => setSelections((current) => ({
    ...current,
    [dimensionId]: current[dimensionId].includes(value) ? current[dimensionId].filter((item) => item !== value) : [...current[dimensionId], value],
  }));
  const clear = () => {
    setSelections(initialSelections(baseDimensions));
    setYearRange(bounds);
    setQuery("");
  };
  const range = { ...list.range(copy), bounds, value: yearRange, onChange: setYearRange };
  const [title, empty] = [appCopy[lang].tabs[collection], copy.empty];

  return (
    <>
      <PageHead title={title} description={copy.pageIntro}>
        <SearchField value={query} onChange={setQuery} placeholder={list.placeholder(copy)} clearLabel={copy.clearSearch} />
      </PageHead>
      <div className="catalog">
        <FacetSidebar
          dimensions={dimensions}
          selections={selections}
          facetCounts={facetCounts}
          onToggle={toggle}
          ranges={[range]}
          copy={copy}
          label={copy.filterLabel(title)}
        />
        <section className="catalog-results" aria-label={copy.filterLabel(title)}>
          <ResultsBar
            resultCount={visible.length}
            totalCount={list.entries.length}
            activeFilters={activeFilterPills({ dimensions, selections, onToggle: toggle, ranges: [range] })}
            onClear={clear}
            sortBy={sortBy}
            sortOptions={list.sortOptions}
            onSortChange={setSortBy}
            copy={copy}
          />
          {visible.length === 0 ? (
            <div className="empty-state">
              <b>{empty[0]}</b>
              <span>{empty[1]}</span>
              <button onClick={clear}>{empty[2]}</button>
            </div>
          ) : (
            <>
              <div className="paper-list">
                {visible.slice(0, limit).map((entry) => <list.Card {...{ [collection === "papers" ? "paper" : "project"]: entry }} lang={lang} key={entry.id} />)}
              </div>
              {visible.length > limit && (
                <div className="show-more">
                  <span>{copy.shownOf(limit, visible.length)}</span>
                  <button type="button" onClick={() => setLimit((count) => count + PAGE)}>{copy.showMore}</button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
