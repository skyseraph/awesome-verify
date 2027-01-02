// Taxonomy helpers shared by the filter sidebar, cards, and detail pages.
import {
  LICENSE_LABELS,
  projectDimensions,
  projectMetaDimensions,
  starBuckets,
} from "../../../data/taxonomy.js";

// Chinese names for the values that come from repository metadata, which the taxonomy lists no items for.
const META_LABELS_ZH = { "Not specified": "未声明", Other: "其他", "under 1k": "1k 以下" };

// The same dimension in one language: labels, help text, and option labels. A value's Chinese name
// sits in the taxonomy next to its description.
export function localizeDimension(dimension, lang) {
  const zh = lang === "zh";
  const zhLabel = (value) => dimension.help?.items?.find((item) => item.value === value)?.labelZh ?? META_LABELS_ZH[value] ?? value;
  const localize = (item) => ({ ...item, label: zh ? zhLabel(item.value) : item.value });
  const help = dimension.help
    ? {
        ...dimension.help,
        summary: zh ? dimension.help.summaryZh ?? dimension.help.summary : dimension.help.summary,
        ...(dimension.help.note
          ? { note: zh ? dimension.help.noteZh ?? dimension.help.note : dimension.help.note }
          : {}),
        items: (dimension.help.items ?? []).map((item) => ({
          ...item,
          term: zh ? item.labelZh ?? item.value : item.value,
          description: zh ? item.descriptionZh ?? item.description : item.description,
        })),
      }
    : null;
  return {
    id: dimension.id,
    label: zh ? dimension.labelZh ?? dimension.label : dimension.label,
    help,
    options: dimension.options.map(localize),
  };
}

export const localizeDimensions = (dimensions, lang) => dimensions.map((dimension) => localizeDimension(dimension, lang));

// The dimension the README groups the catalog by: "layer" in the reference implementation. A
// collection that organizes its entries by another dimension changes it here and in
// scripts/generate-readme.mjs (which says so when it is missing).
export const ORGANIZING = "layer";
export const organizingOf = (dimensions) => dimensions.find(({ id }) => id === ORGANIZING);

// Metadata-driven facets: license class, implementation language, and a star bucket.
export function licenseLabel(spdxId) {
  return LICENSE_LABELS[(spdxId ?? "none").toLowerCase()] ?? LICENSE_LABELS.other;
}

export function starBucket(stars) {
  return starBuckets.find((bucket) => (bucket.min === undefined || stars >= bucket.min) && (bucket.max === undefined || stars <= bucket.max))?.value;
}

export function projectMetaFacets(project) {
  return {
    license: [licenseLabel(project.license)],
    language: project.language ? [project.language] : [],
    stars: [starBucket(project.stars)],
  };
}

// The facet values of a project, including the metadata-driven dimensions.
export function projectFacets(project) {
  return { ...project.facets, ...projectMetaFacets(project) };
}

// The metadata-driven project dimensions with their options taken from the data: every license
// and language in the collection, most common first, and the fixed star buckets.
export function projectDimensionsFor(projects) {
  const tally = (valuesOf) => {
    const counts = new Map();
    for (const project of projects) for (const value of valuesOf(project)) counts.set(value, (counts.get(value) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value]) => ({ value }));
  };
  return [
    ...projectDimensions,
    { ...projectMetaDimensions[0], options: tally((project) => projectMetaFacets(project).license) },
    { ...projectMetaDimensions[1], options: tally((project) => projectMetaFacets(project).language) },
    { ...projectMetaDimensions[2], options: starBuckets.map(({ value }) => ({ value })) },
  ];
}
