// An entry's taxonomy labels, one row per dimension. Values link to the list filtered by that
// label when `hrefFor` is given, otherwise they are plain chips.
import { filterPath } from "../lib/navigation.js";

export default function TaxonomyProfile({ entry, dimensions, facetsOf, lang, label, hrefFor = (dimension, value) => filterPath(entry.collection, dimension, value), compact = false }) {
  const facets = facetsOf(entry);
  const valueLabel = (dimension, value) => dimension.options.find((option) => option.value === value)?.label ?? value;
  return (
    <section className={`taxonomy-profile${compact ? " is-compact" : ""}`} aria-label={label} lang={lang}>
      {dimensions.map((dimension) => {
        const values = facets[dimension.id] ?? [];
        if (values.length === 0) return null;
        return (
          <div className="taxonomy-profile-row" key={dimension.id}>
            <strong>{dimension.label}</strong>
            <div>
              {values.map((value) => (
                hrefFor
                  ? <a href={hrefFor(dimension.id, value)} key={value}>{valueLabel(dimension, value)}</a>
                  : <span key={value}>{valueLabel(dimension, value)}</span>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
