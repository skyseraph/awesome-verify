import { memo, useMemo, useState } from "react";
import { paperCardCopy, projectCardCopy } from "../i18n.js";
import { filterPath } from "../lib/navigation.js";
import { compactNumber, formatAuthors, shortDate } from "../lib/format.js";
import { paperFilterDimensions } from "../data/index.js";
import { localizeDimensions, ORGANIZING, organizingOf, projectDimensionsFor, projectFacets } from "../lib/taxonomy.js";
import { localized } from "../i18n.js";
import TaxonomyProfile from "./TaxonomyProfile.jsx";

const StatusChip = ({ status, children }) => <span className={`status-chip is-${status}`}>{children}</span>;

// The layer labels shown as tags under a card's summary.
// Each tag opens the collection filtered by that layer.
function LayerTags({ entry, dimension }) {
  return (
    <div className="paper-tags">
      {entry.facets[ORGANIZING].map((value) => {
        const label = dimension.options.find((option) => option.value === value)?.label ?? value;
        return <a className="tag" href={filterPath(entry.collection, ORGANIZING, value)} key={value}>{label}</a>;
      })}
    </div>
  );
}

export const PaperCard = memo(function PaperCard({ paper, lang }) {
  const [showAbstract, setShowAbstract] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const copy = paperCardCopy[lang];
  const dimensions = useMemo(() => localizeDimensions(paperFilterDimensions, lang), [lang]);
  const layer = organizingOf(dimensions);
  return (
    <article className="paper-card">
      <div className="paper-top">
        {paper.nickname && <span className="paper-nick">{paper.nickname}</span>}
        <StatusChip status={paper.status}>{paper.status === "accepted" ? copy.accepted : copy.preprint}</StatusChip>
        <span className="paper-meta">
          <span>{paper.venue}</span>
          <span>{shortDate(paper.published, lang)}</span>
          <span>arXiv:{paper.id}</span>
          {paper.citations > 0 && <span className="cite-badge">{copy.citations(compactNumber(paper.citations, lang))}</span>}
        </span>
      </div>
      <h3 className="paper-title"><a href={paper.href}>{paper.title}</a></h3>
      <p className="paper-authors">{formatAuthors(paper, lang, copy.authors)}</p>
      <p className="entry-summary">{localized(paper, "summary", lang)}</p>
      <div className="paper-foot">
        <LayerTags entry={paper} dimension={layer} />
        <div className="paper-links">
          <a href={paper.arxiv} target="_blank" rel="noreferrer">arXiv</a>
          {paper.code[0] && <a href={paper.code[0]} target="_blank" rel="noreferrer">{copy.code}</a>}
          <button className="abstract-toggle" type="button" aria-expanded={showAbstract} onClick={() => setShowAbstract((value) => !value)}>
            {showAbstract ? copy.hideAbstract : copy.showAbstract}
          </button>
          <button className="abstract-toggle" type="button" aria-expanded={showProfile} onClick={() => setShowProfile((value) => !value)}>
            {showProfile ? copy.hideProfile : copy.showProfile}
          </button>
        </div>
      </div>
      {showAbstract && <p className="paper-abstract">{paper.abstract}</p>}
      {showProfile && <TaxonomyProfile entry={paper} dimensions={dimensions} facetsOf={(entry) => entry.facets} lang={lang} label={copy.profileLabel} />}
    </article>
  );
});

export const ProjectCard = memo(function ProjectCard({ project, lang }) {
  const [showProfile, setShowProfile] = useState(false);
  const copy = projectCardCopy[lang];
  const dimensions = useMemo(() => localizeDimensions(projectDimensionsFor([project]), lang), [lang, project]);
  const layer = organizingOf(dimensions);
  return (
    <article className="paper-card project-card">
      <div className="paper-top">
        <span className="paper-nick">{project.nickname}</span>
        <span className="status-chip is-project">{project.license ?? copy.noLicense}</span>
        <span className="paper-meta">
          {project.language && <span>{project.language}</span>}
          <span>{copy.stars(compactNumber(project.stars, lang))}</span>
          {project.version && <span>{project.version}</span>}
          <span>{shortDate(project.created, lang)}</span>
        </span>
      </div>
      <h3 className="paper-title"><a href={project.href}>{project.title}</a></h3>
      <p className="paper-authors"><strong>{copy.maintainers}</strong> {project.maintainers}</p>
      <p className="entry-summary">{localized(project, "summary", lang)}</p>
      <div className="paper-foot">
        <LayerTags entry={project} dimension={layer} />
        <div className="paper-links">
          <a href={project.url} target="_blank" rel="noreferrer">GitHub</a>
          {project.docs && <a href={project.docs} target="_blank" rel="noreferrer">{copy.docs}</a>}
          <button className="abstract-toggle" type="button" aria-expanded={showProfile} onClick={() => setShowProfile((value) => !value)}>
            {showProfile ? copy.hideProfile : copy.showProfile}
          </button>
        </div>
      </div>
      {showProfile && <TaxonomyProfile entry={project} dimensions={dimensions} facetsOf={projectFacets} lang={lang} label={copy.profileLabel} />}
    </article>
  );
});
