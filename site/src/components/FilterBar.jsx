import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "./Icons.jsx";

// Two range inputs stacked on one rail: the lower and upper bound of a numeric filter.
function RangeFilter({ label, min, max, value, onChange, copy }) {
  const [low, high] = value;
  if (min === max) {
    return (
      <div className="range-copy">
        <span>{label}</span>
        <strong>{min}</strong>
      </div>
    );
  }
  const percent = (number) => ((number - min) / (max - min)) * 100;
  return (
    <div className="range-filter">
      <div className="range-copy">
        <span>{label}</span>
        <strong>{low} <i>—</i> {high}</strong>
      </div>
      <div className="dual-range" style={{ "--range-start": `${percent(low)}%`, "--range-end": `${percent(high)}%` }}>
        <div className="range-rail" />
        <input type="range" min={min} max={max} value={low} aria-label={copy.minimum(label)} onChange={(event) => onChange([Math.min(Number(event.target.value), high), high])} />
        <input type="range" min={min} max={max} value={high} aria-label={copy.maximum(label)} onChange={(event) => onChange([low, Math.max(Number(event.target.value), low)])} />
      </div>
      <div className="range-ends"><span>{min}</span><span>{max}</span></div>
    </div>
  );
}

// The definition of one dimension: its summary, each option, children, and a note.
function DimensionHelp({ dimension, copy }) {
  const { help } = dimension;
  const roots = help.items.filter((item) => !item.parent);
  return (
    <section className="dimension-help" aria-label={copy.definitions(dimension.label)}>
      <p className="dimension-help-summary">{help.summary}</p>
      {roots.length > 0 && (
        <div className="dimension-help-list">
          {roots.map((item) => (
            <article className="dimension-help-item" key={item.term}>
              <h4>{item.term}</h4>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      )}
      {help.note && <p className="dimension-help-note"><span>{copy.note}</span>{help.note}</p>}
    </section>
  );
}

// A collapsible dimension with a "?" that opens its definitions above the options.
function Facet({ id, label, help, selectedCount, open, onOpenToggle, copy, children }) {
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <section className={`facet${open ? " is-open" : ""}`}>
      <div className="facet-head">
        <button type="button" className="facet-title" aria-expanded={open} onClick={onOpenToggle}>
          <span>{label}</span>
          {selectedCount > 0 && <b>{selectedCount}</b>}
        </button>
        {help && (
          <button type="button" className={`facet-help${helpOpen ? " is-active" : ""}`} aria-label={copy.explain(label)} aria-expanded={helpOpen} title={copy.explain(label)} onClick={() => setHelpOpen((value) => !value)}>
            ?
          </button>
        )}
        <button type="button" className="facet-disclosure" aria-hidden="true" tabIndex={-1} onClick={onOpenToggle}>
          {open ? "−" : "+"}
        </button>
      </div>
      {helpOpen && <DimensionHelp dimension={{ label, help }} copy={copy} />}
      {open && children}
    </section>
  );
}

export function SearchField({ value, onChange, placeholder, clearLabel }) {
  const inputRef = useRef(null);
  // "/" or Cmd-K move focus to the search box.
  useEffect(() => {
    const handleKeyDown = (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
      if (((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") || (event.key === "/" && !typing)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  return (
    <label className="search-field">
      <SearchIcon />
      <input ref={inputRef} type="search" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      {value !== "" && (
        <button type="button" className="search-clear" aria-label={clearLabel} onClick={() => { onChange(""); inputRef.current?.focus(); }}>×</button>
      )}
      <kbd>/</kbd>
    </label>
  );
}

export function FacetSidebar({ dimensions, selections, facetCounts, onToggle, ranges, copy, label }) {
  // The first dimensions start open; on narrow screens the whole sidebar folds behind a toggle.
  const [openIds, setOpenIds] = useState(() => new Set(dimensions.slice(0, 3).map(({ id }) => id)));
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeCount = dimensions.reduce((total, { id }) => total + selections[id].length, 0);
  useEffect(() => {
    const close = (event) => { if (event.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const toggleOpen = (id) => setOpenIds((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const rangeActive = ranges.some(({ bounds, value }) => value[0] !== bounds[0] || value[1] !== bounds[1]);
  return (
    <aside className="facets" aria-label={label}>
      <button type="button" className="facets-toggle" aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
        {copy.filters}{activeCount || rangeActive ? ` · ${activeCount + (rangeActive ? 1 : 0)}` : ""}
        <span aria-hidden="true">{mobileOpen ? "−" : "+"}</span>
      </button>
      <div className={`facets-body${mobileOpen ? " is-open" : ""}`}>
        {dimensions.map((dimension) => (
          <Facet
            key={dimension.id}
            id={dimension.id}
            label={dimension.label}
            help={dimension.help}
            selectedCount={selections[dimension.id].length}
            open={openIds.has(dimension.id) || selections[dimension.id].length > 0}
            onOpenToggle={() => toggleOpen(dimension.id)}
            copy={copy}
          >
            <ul className="facet-options">
              {dimension.options.map((option) => (
                <li key={option.value}>
                  <label className="facet-option">
                    <input type="checkbox" checked={selections[dimension.id].includes(option.value)} aria-label={option.label} onChange={() => onToggle(dimension.id, option.value)} />
                    <span>{option.label}</span>
                    <small>{facetCounts[dimension.id][option.value] ?? 0}</small>
                  </label>
                </li>
              ))}
            </ul>
          </Facet>
        ))}
        <Facet
          id="range"
          label={copy.numericRange}
          help={copy.rangeHelp([ranges[0].help])}
          selectedCount={0}
          open={openIds.has("range") || rangeActive}
          onOpenToggle={() => toggleOpen("range")}
          copy={copy}
        >
          <div className="facet-ranges">
            {ranges.map((range) => (
              <RangeFilter key={range.label} label={range.label} min={range.bounds[0]} max={range.bounds[1]} value={range.value} onChange={range.onChange} copy={copy} />
            ))}
          </div>
        </Facet>
      </div>
    </aside>
  );
}

export function ResultsBar({ resultCount, totalCount, activeFilters, onClear, sortBy, sortOptions, onSortChange, copy }) {
  const count = copy.resultCount(resultCount, totalCount);
  return (
    <div className="results-bar">
      <div className="results-summary">
        <span className="results-count">
          {count.before}<b>{count.visible}</b>{count.middle}{count.total}{count.after}
        </span>
        {activeFilters.map((filter) => (
          <button type="button" className="filter-pill" onClick={filter.onRemove} aria-label={copy.removeFilter(filter.label)} key={filter.key}>
            {filter.label}<span aria-hidden="true">×</span>
          </button>
        ))}
        {activeFilters.length > 0 && (
          <button type="button" className="clear-link" onClick={onClear}>{copy.clearAll}</button>
        )}
      </div>
      <label className="sort-select">
        <span>{copy.sortLabel}</span>
        <select value={sortBy} aria-label={copy.sortLabel} onChange={(event) => onSortChange(event.target.value)}>
          {sortOptions.map((option) => <option value={option} key={option}>{copy.sortOptions[option]}</option>)}
        </select>
      </label>
    </div>
  );
}

// Pills for the filters currently narrowing the list, each removable on its own.
export function activeFilterPills({ dimensions, selections, onToggle, ranges }) {
  const pills = dimensions.flatMap((dimension) => selections[dimension.id].map((value) => ({
    key: `${dimension.id}:${value}`,
    label: dimension.options.find((option) => option.value === value)?.label ?? value,
    onRemove: () => onToggle(dimension.id, value),
  })));
  for (const range of ranges) {
    const [low, high] = range.value;
    if (low !== range.bounds[0] || high !== range.bounds[1]) {
      const span = low === high ? `${low}` : `${low}–${high}`;
      pills.push({ key: range.label, label: `${range.label} ${span}`, onRemove: () => range.onChange(range.bounds) });
    }
  }
  return pills;
}
