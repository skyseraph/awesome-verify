import { useEffect, useRef, useState } from "react";
import { heroHubs, heroNodes, projectHeroHubs, projectHeroNodes } from "virtual:hero-layouts";
import { blogFeed, counts, heroEdges, recent } from "virtual:home-data";
import { blogPosts } from "../data/posts.js";
import { homeCopy, localized } from "../i18n.js";
import { HERO_HEIGHT, HERO_WIDTH } from "../lib/hero.js";
import { PATHS, postPath } from "../lib/navigation.js";
import { fullNumber, shortDate } from "../lib/format.js";
import BrandMark from "./BrandMark.jsx";

// One hero simulation per dataset: the papers wander over their citation network, the projects —
// sized by stars and linked by nothing — over the same canvas. Both layouts are computed at build
// time (see vite.config.js), and each simulation is built once at load.

// Every node wanders along a slowly turning heading. A soft spring pulls it back toward its
// laid-out position, and link springs keep citing and cited papers near their laid-out distance,
// so neighbors move together. Larger nodes are heavier and wander less.
const WANDER = 0.11;
const TURN = 0.25;
const HOME_PULL = 0.0011;
const LINK_PULL = 0.0006;
const WALL_PULL = 0.01;
const DAMPING = 0.92;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function heroSimulation(nodes, hubIds, edges) {
  const hubSet = new Set(hubIds);
  const indexOf = new Map(nodes.map((node, index) => [node.id, index]));
  // Each link is [citing, cited] as node indexes.
  const links = edges.filter((edge) => indexOf.has(edge.source) && indexOf.has(edge.target)).map((edge) => [indexOf.get(edge.source), indexOf.get(edge.target)]);
  const linksOfNode = nodes.map(() => []);
  links.forEach(([source, target], index) => {
    linksOfNode[source].push(index);
    linksOfNode[target].push(index);
  });
  const labeledHubs = [...hubSet].map((id) => indexOf.get(id)).filter((index) => index !== undefined);
  const restLengths = links.map(([source, target]) => Math.hypot(nodes[source].x - nodes[target].x, nodes[source].y - nodes[target].y));
  const motion = nodes.map((node) => ({ vx: 0, vy: 0, heading: Math.random() * 2 * Math.PI, mass: 1 + node.radius / 8 }));
  // Current positions, shared by the animation loop and the pointer handler.
  const positions = new Float32Array(nodes.length * 2);
  nodes.forEach((node, index) => {
    positions[index * 2] = node.x;
    positions[index * 2 + 1] = node.y;
  });

  // One step of the motion. The hovered node, if any, holds still so its label stays readable.
  function step(focus) {
    const forces = new Float32Array(nodes.length * 2);
    nodes.forEach((node, index) => {
      const state = motion[index];
      const x = positions[index * 2];
      const y = positions[index * 2 + 1];
      state.heading += (Math.random() - 0.5) * TURN;
      // Soft walls keep nodes near the edges inside the canvas.
      forces[index * 2] = Math.cos(state.heading) * WANDER + (node.x - x) * HOME_PULL
        + (Math.max(0, 24 - x) - Math.max(0, x - (HERO_WIDTH - 24))) * WALL_PULL;
      forces[index * 2 + 1] = Math.sin(state.heading) * WANDER + (node.y - y) * HOME_PULL
        + (Math.max(0, 40 - y) - Math.max(0, y - HERO_HEIGHT)) * WALL_PULL;
    });
    links.forEach(([source, target], index) => {
      const dx = positions[target * 2] - positions[source * 2];
      const dy = positions[target * 2 + 1] - positions[source * 2 + 1];
      const distance = Math.max(Math.hypot(dx, dy), 1);
      const pull = ((distance - restLengths[index]) * LINK_PULL) / distance;
      forces[source * 2] += dx * pull;
      forces[source * 2 + 1] += dy * pull;
      forces[target * 2] -= dx * pull;
      forces[target * 2 + 1] -= dy * pull;
    });
    nodes.forEach((_, index) => {
      const state = motion[index];
      const damping = index === focus ? 0.6 : DAMPING;
      state.vx = (state.vx + forces[index * 2] / state.mass) * damping;
      state.vy = (state.vy + forces[index * 2 + 1] / state.mass) * damping;
      positions[index * 2] += state.vx;
      positions[index * 2 + 1] += state.vy;
    });
  }

  // The motion runs for a while before the first frame, so it starts mid-drift instead of every
  // node setting off from rest at once.
  if (!REDUCED_MOTION) for (let count = 0; count < 300; count += 1) step(null);

  const xOf = (index) => positions[index * 2].toFixed(1);
  const yOf = (index) => positions[index * 2 + 1].toFixed(1);
  const labelY = (index) => positions[index * 2 + 1] + nodes[index].radius * 0.55 + 14;
  const sizeOf = (index) => (nodes[index].radius * 0.55).toFixed(1);

  // Links of one style share one path, so a frame updates one attribute instead of one per line.
  function linksPath(list) {
    let path = "";
    for (const index of list) path += `M${xOf(links[index][0])} ${yOf(links[index][0])}L${xOf(links[index][1])} ${yOf(links[index][1])}`;
    return path;
  }

  // Each circle is two arcs.
  function nodesPath(list) {
    let path = "";
    for (const index of list) {
      const size = sizeOf(index);
      const left = (positions[index * 2] - nodes[index].radius * 0.55).toFixed(1);
      path += `M${left} ${yOf(index)}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0`;
    }
    return path;
  }

  // A hovered node's links and neighbors stand out from the rest.
  function neighborhood(focus) {
    if (focus === null) return { links: [], nodes: new Set() };
    return { links: linksOfNode[focus], nodes: new Set([focus, ...linksOfNode[focus].flatMap((link) => links[link])]) };
  }

  function nodeGroups(near) {
    const groups = { "": [], "is-hub": [], "is-near": [], "is-hub is-near": [] };
    nodes.forEach((node, index) => {
      groups[[hubSet.has(node.id) && "is-hub", near.has(index) && "is-near"].filter(Boolean).join(" ")].push(index);
    });
    return groups;
  }

  const allLinks = links.map((_, index) => index);
  return { nodes, links, linksOfNode, labeledHubs, positions, xOf, yOf, labelY, linksPath, nodesPath, neighborhood, nodeGroups, allLinks, step };
}

const DATASETS = {
  papers: heroSimulation(heroNodes, heroHubs, heroEdges),
  projects: heroSimulation(projectHeroNodes, projectHeroHubs, []),
};

const PULSES = [0, 1, 2, 3];

function HeroNetwork({ data, variant }) {
  const { nodes, links, linksOfNode, labeledHubs, positions, xOf, yOf, labelY, linksPath, nodesPath, neighborhood, nodeGroups, allLinks, step } = data;
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const focusRef = useRef(null);
  const [focus, setFocus] = useState(null);

  useEffect(() => {
    if (REDUCED_MOTION) return undefined;
    const svg = rootRef.current;
    const sparks = [...svg.querySelectorAll(".network-pulses circle")];
    const pulses = sparks.map(() => ({ link: -1, start: 0 }));
    let frame = 0;
    let lastStep = 0;
    let nextPulse = 0;

    const draw = () => {
      const near = neighborhood(focusRef.current);
      const groups = nodeGroups(near.nodes);
      for (const path of svg.querySelectorAll("[data-links]")) path.setAttribute("d", linksPath(path.dataset.links === "near" ? near.links : allLinks));
      for (const path of svg.querySelectorAll("[data-nodes]")) path.setAttribute("d", nodesPath(groups[path.dataset.nodes]));
      // Labels and the focus layer follow their node.
      for (const element of svg.querySelectorAll("[data-index]")) {
        const index = Number(element.dataset.index);
        const isLabel = element.tagName === "text";
        element.setAttribute(isLabel ? "x" : "cx", xOf(index));
        element.setAttribute(isLabel ? "y" : "cy", (isLabel ? labelY(index) : positions[index * 2 + 1]).toFixed(1));
      }
    };

    // A few faint pulses run from the cited paper to the paper that cites it. The projects carry
    // no links, so there is nothing for a pulse to run along.
    const movePulses = (time) => {
      if (links.length === 0) return;
      pulses.forEach((pulse, slot) => {
        if (pulse.link < 0 && time >= nextPulse) {
          // While a node is focused, pulses only run along its own links.
          const pool = focusRef.current === null ? null : linksOfNode[focusRef.current];
          if (!pool || pool.length) {
            pulse.link = pool ? pool[Math.floor(Math.random() * pool.length)] : Math.floor(Math.random() * links.length);
            pulse.start = time;
            nextPulse = time + (pool ? 300 : 900);
          }
        }
        const spark = sparks[slot];
        const progress = (time - pulse.start) / 3000;
        if (pulse.link < 0 || progress >= 1) {
          pulse.link = -1;
          spark.setAttribute("opacity", "0");
          return;
        }
        const [citing, cited] = links[pulse.link];
        const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
        spark.setAttribute("cx", (positions[cited * 2] + (positions[citing * 2] - positions[cited * 2]) * eased).toFixed(1));
        spark.setAttribute("cy", (positions[cited * 2 + 1] + (positions[citing * 2 + 1] - positions[cited * 2 + 1]) * eased).toFixed(1));
        spark.setAttribute("opacity", (Math.sin(Math.PI * progress) * 0.6).toFixed(2));
      });
    };

    const tick = (time) => {
      frame = requestAnimationFrame(tick);
      if (time - lastStep < 32) return;
      lastStep = time;
      step(focusRef.current);
      draw();
      movePulses(time);
    };

    // Pause while the hero is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !frame) frame = requestAnimationFrame(tick);
      if (!entry.isIntersecting && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Hover is tracked over the whole hero, so a node under the headline still shows its name.
  useEffect(() => {
    const hero = rootRef.current.parentElement;
    const updateFocus = (next) => {
      if (next === focusRef.current) return;
      focusRef.current = next;
      setFocus(next);
    };
    const handlePointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const matrix = canvasRef.current.getScreenCTM();
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const reach = 14 / matrix.a;
      let nearest = null;
      let nearestDistance = Infinity;
      nodes.forEach((node, index) => {
        const distance = Math.hypot(positions[index * 2] - point.x, positions[index * 2 + 1] - point.y);
        if (distance < node.radius * 0.55 + reach && distance < nearestDistance) {
          nearest = index;
          nearestDistance = distance;
        }
      });
      updateFocus(nearest);
    };
    hero.addEventListener("pointermove", handlePointerMove);
    hero.addEventListener("pointerleave", () => updateFocus(null));
    return () => {
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", () => updateFocus(null));
    };
  }, []);

  const near = neighborhood(focus);
  const groups = nodeGroups(near.nodes);
  const viewBox = `0 20 ${HERO_WIDTH} ${HERO_HEIGHT}`;
  return (
    <div ref={rootRef} className={`hero-network${variant === "projects" ? " is-projects" : ""}${focus === null ? "" : " has-focus"}`} aria-hidden="true">
      <svg ref={canvasRef} className="network-canvas" viewBox={viewBox} preserveAspectRatio="xMaxYMid meet">
        <defs>
          {/* The network fades out toward the headline on wide screens and toward the bottom on narrow ones. */}
          <linearGradient id="hero-fade-side" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <linearGradient id="hero-fade-bottom" gradientUnits="userSpaceOnUse" x1="0" y1={HERO_HEIGHT - 148} x2="0" y2={HERO_HEIGHT + 20}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="hero-mask-side" maskUnits="userSpaceOnUse" x="-100" y="-100" width={HERO_WIDTH + 200} height={HERO_HEIGHT + 220}>
            <rect x="-100" y="-100" width={HERO_WIDTH + 200} height={HERO_HEIGHT + 220} fill="url(#hero-fade-side)" />
          </mask>
          <mask id="hero-mask-bottom" maskUnits="userSpaceOnUse" x="-100" y="-100" width={HERO_WIDTH + 200} height={HERO_HEIGHT + 220}>
            <rect x="-100" y="-100" width={HERO_WIDTH + 200} height={HERO_HEIGHT + 220} fill="url(#hero-fade-bottom)" />
          </mask>
        </defs>
        <g className="network-graph">
          <path className="network-links" data-links="all" d={linksPath(allLinks)} />
          {focus !== null && <path className="network-links is-near" data-links="near" d={linksPath(near.links)} />}
          {Object.entries(groups).map(([style, list]) => (
            <path className={`network-nodes ${style}`.trim()} data-nodes={style} d={nodesPath(list)} key={style || "plain"} />
          ))}
          <g className="network-pulses">
            {PULSES.map((slot) => <circle r="2.2" opacity="0" key={slot} />)}
          </g>
          <g className="network-labels">
            {labeledHubs.filter((index) => index !== focus).map((index) => (
              <text className={near.nodes.has(index) ? "is-near" : undefined} data-index={index} x={xOf(index)} y={labelY(index)} textAnchor="middle" key={nodes[index].id}>
                {nodes[index].nickname}
              </text>
            ))}
          </g>
        </g>
      </svg>
      {/* The hovered node and its name sit above the fade and the hero text. */}
      <svg className="network-overlay" viewBox={viewBox} preserveAspectRatio="xMaxYMid meet">
        {focus !== null && (
          <g className="network-focus">
            <circle data-index={focus} cx={xOf(focus)} cy={yOf(focus)} r={nodes[focus].radius * 0.55} />
            <text data-index={focus} x={xOf(focus)} y={labelY(focus)} textAnchor="middle">{nodes[focus].nickname}</text>
          </g>
        )}
      </svg>
    </div>
  );
}

function Hero({ copy, lang }) {
  const { keep, emphasis } = copy.title;
  // The landscape behind the headline: the paper citation network, or the project star landscape.
  const [view, setView] = useState("papers");
  const stats = [
    [counts.papers, copy.stats.papers, PATHS.papers],
    [counts.projects, copy.stats.projects, PATHS.projects],
    [counts.citations, copy.stats.citations, PATHS.graph],
    [counts.code, copy.stats.code, PATHS.code],
  ];
  return (
    <section className="home-hero">
      <HeroNetwork key={view} data={DATASETS[view]} variant={view} />
      <div className="container">
        <div className="home-hero-copy">
          <h1><span>{keep}</span><em>{emphasis}</em></h1>
          <p className="home-lede">{copy.lede}</p>
          <div className="home-stats">
            {stats.map(([count, label, href]) => (
              <a href={href} key={label}>
                <b>{fullNumber(count, lang)}</b>
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="home-hero-tools">
        <div className="graph-dataset-switch hero-view-switch" role="group" aria-label={copy.viewLabel}>
          {["papers", "projects"].map((option) => (
            <button type="button" aria-pressed={view === option} className={view === option ? "is-active" : ""} onClick={() => setView(option)} key={option}>
              {option === "papers" ? copy.viewPapers : copy.viewProjects}
            </button>
          ))}
        </div>
        <p className="home-hero-note">{view === "papers" ? copy.graphNote : copy.projectGraphNote}</p>
        {/* The project landscape is a teaser: the full graph is pannable and zoomable on its own page. */}
        {view === "projects" && <a className="home-hero-graph-link" href={PATHS.stars}>{copy.graphLink}</a>}
      </div>
    </section>
  );
}

// The four newest papers and the four newest projects, computed with the collection at build time.

function RecentlyAdded({ copy, lang }) {
  return (
    <section className="home-block" id="recently-added" aria-labelledby="recently-added-title">
      <div className="section-head">
        <h2 id="recently-added-title">{copy.recentTitle}</h2>
        <p>
          <a href={PATHS.papers}>{copy.allPapers} →</a>
          <a href={PATHS.projects}>{copy.allProjects} →</a>
        </p>
      </div>
      <ol className="entry-list">
        {recent.map((entry) => (
          <li className={`entry entry--${entry.kind}`} key={entry.id}>
            <div className="entry-meta">
              <span>{copy.kinds[entry.kind]}</span>
              {entry.nickname && <span className="entry-name">{entry.nickname}</span>}
              <time dateTime={entry.added}>{shortDate(entry.added, lang)}</time>
            </div>
            <h3><a href={entry.href}>{entry.title}</a></h3>
            <p>{localized(entry, "summary", lang)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Guide({ lang }) {
  const guide = blogPosts.find((post) => post.guide);
  // A website without a guide post shows no guide block at all.
  if (!guide) return null;
  const copy = homeCopy[lang];
  return (
    <section className="home-block guide-feature" aria-labelledby="guide-title">
      <span className="guide-mark" aria-hidden="true"><BrandMark /></span>
      <div className="guide-text">
        <p className="guide-eyebrow">{copy.guideEyebrow}</p>
        <h2 id="guide-title"><a href={postPath(guide.id)}>{localized(guide, "title", lang)}</a></h2>
        <p className="guide-summary">{copy.guideSummary}</p>
        <a className="guide-link" href={postPath(guide.id)}>{guide.linkLabel[lang]} →</a>
      </div>
    </section>
  );
}

function FromTheBlog({ copy, lang }) {
  // A post of the blog that is a copy of a post from here is linked from that post, not listed twice.
  const fromBlog = blogFeed.posts.filter((post) => !post.copyOf);
  const copyOnBlog = (id) => blogFeed.posts.find((post) => post.copyOf === id);
  const tag = blogFeed.tags[0];
  return (
    <section className="home-block" id="blog" aria-labelledby="blog-title">
      <div className="section-head">
        <h2 id="blog-title">{copy.blogTitle}</h2>
        {tag && <p><a href={`${blogFeed.source}/tags/${encodeURIComponent(tag)}/`} target="_blank" rel="noreferrer">{copy.allOnBlog(tag)}</a></p>}
      </div>
      <ol className="entry-list">
        {blogPosts.map((post) => (
          <li className="entry entry--post" key={post.id}>
            <div className="entry-meta">
              <span>{localized(post, "kind", lang)}</span>
              <time dateTime={post.published}>{shortDate(post.published, lang)}</time>
            </div>
            <h3><a href={postPath(post.id)}>{localized(post, "title", lang)}</a></h3>
            <p>{localized(post, "summary", lang)}</p>
            {copyOnBlog(post.id) && <p className="entry-source"><a href={copyOnBlog(post.id).url} target="_blank" rel="noreferrer">{copy.alsoOnBlog}</a></p>}
          </li>
        ))}
        {fromBlog.map((post) => (
          <li className="entry entry--post entry--external" key={post.url}>
            <div className="entry-meta">
              <span>{copy.onBlog}</span>
              {post.series && <span>{copy.series(post.series)}</span>}
              <time dateTime={post.published}>{shortDate(post.published, lang)}</time>
            </div>
            <h3><a href={post.url} target="_blank" rel="noreferrer">{post.title}</a></h3>
            <p>{post.summary}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function HomePage({ lang }) {
  const copy = homeCopy[lang];
  return (
    <>
      <Hero copy={copy} lang={lang} />
      <div className="container">
        <div className="home-column">
          <RecentlyAdded copy={copy} lang={lang} />
          <Guide lang={lang} />
          <FromTheBlog copy={copy} lang={lang} />
        </div>
      </div>
    </>
  );
}
