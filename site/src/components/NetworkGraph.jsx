import { useEffect, useMemo, useRef, useState } from "react";
import { nodeName } from "../lib/format.js";
import { clamp, createViewport } from "../lib/layout.js";

const WIDTH = 920;
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 3;

// The centroid and spread of the pointers currently on the canvas, for panning and pinching.
function gesture(pointers) {
  const points = [...pointers.values()];
  const centroid = points.reduce((total, point) => ({ x: total.x + point.x / points.length, y: total.y + point.y / points.length }), { x: 0, y: 0 });
  const distance = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;
  return { centroid, distance };
}

// An edge stops short of both circles, so the arrowhead sits on the rim of its target.
function edgeCoordinates(source, target) {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.max(Math.hypot(dx, dy), 1);
  return {
    x1: source.x + (dx / distance) * (source.radius + 4),
    y1: source.y + (dy / distance) * (source.radius + 4),
    x2: target.x - (dx / distance) * (target.radius + 9),
    y2: target.y - (dy / distance) * (target.radius + 9),
  };
}

function RelationList({ title, items, empty, onSelect }) {
  return (
    <div className="relation-list">
      <div className="relation-title"><span>{title}</span><b>{items.length}</b></div>
      {items.length === 0 ? <p>{empty}</p> : items.map(({ node, note }) => (
        <button type="button" key={node.id} onClick={() => onSelect(node.id)}>
          <span>{nodeName(node)}</span>
          <small>{note}</small>
        </button>
      ))}
    </div>
  );
}

// A pan-and-zoom network with an inspector for the selected node. The caller supplies the layout,
// colors, metrics, and relations, so the same canvas serves the citation, the code-link, and the
// star-landscape graph.
export default function NetworkGraph({ network, layout, copy, colorOf, metricsOf, relationsOf, labelOf, focusRequest, legend, edgesExpected = true }) {
  const height = layout.height;
  const svgRef = useRef(null);
  // The shape of the canvas element, which the page's width and height limits decide.
  const aspectRef = useRef(height / WIDTH);
  const [aspect, setAspect] = useState(height / WIDTH);
  const viewport = useMemo(() => createViewport(WIDTH, height, (zoom) => (WIDTH / zoom) * aspectRef.current), [height]);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const measure = () => {
      aspectRef.current = svg.clientHeight / Math.max(svg.clientWidth, 1);
      setAspect(aspectRef.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);
  const byId = useMemo(() => new Map(network.nodes.map((node) => [node.id, node])), [network]);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [camera, setCamera] = useState(viewport.defaultCamera);
  const [dragging, setDragging] = useState(false);
  const cameraRef = useRef(camera);
  const pointers = useRef(new Map());
  const gestureRef = useRef(null);
  const moved = useRef(false);
  const suppressClickUntil = useRef(0);

  const updateCamera = (next) => {
    cameraRef.current = next;
    setCamera(next);
  };

  // A new layout puts the camera back at its default.
  useEffect(() => {
    pointers.current.clear();
    gestureRef.current = null;
    setDragging(false);
    updateCamera(viewport.defaultCamera());
  }, [layout, viewport]);

  // A focus request from a detail page or the search box selects a node and centers it.
  useEffect(() => {
    if (!focusRequest?.id) return;
    const node = layout.nodes[focusRequest.id];
    if (!node) return;
    setSelectedId(focusRequest.id);
    setHoveredId(null);
    updateCamera(viewport.constrain({ x: node.x, y: node.y, zoom: 1.65 }));
  }, [focusRequest, layout, viewport]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const handleWheel = (event) => {
      event.preventDefault();
      const current = cameraRef.current;
      const zoom = clamp(current.zoom * Math.exp(-event.deltaY * 0.0015), MIN_ZOOM, MAX_ZOOM);
      const client = { x: event.clientX, y: event.clientY };
      updateCamera(viewport.cameraOn(svg, zoom, viewport.pointAt(svg, current, client), client));
    };
    svg.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg.removeEventListener("wheel", handleWheel);
  }, [viewport]);

  const beginGesture = (svg) => {
    const { centroid, distance } = gesture(pointers.current);
    gestureRef.current = {
      count: pointers.current.size,
      centroid,
      distance,
      camera: cameraRef.current,
      anchor: viewport.pointAt(svg, cameraRef.current, centroid),
    };
  };
  const handlePointerDown = (event) => {
    if (pointers.current.size === 0) moved.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    beginGesture(event.currentTarget);
    setDragging(true);
  };
  const handlePointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!gestureRef.current || gestureRef.current.count !== pointers.current.size) {
      beginGesture(event.currentTarget);
      return;
    }
    const current = gestureRef.current;
    const { centroid, distance } = gesture(pointers.current);
    if (Math.hypot(centroid.x - current.centroid.x, centroid.y - current.centroid.y) > 3 || Math.abs(distance - current.distance) > 3) moved.current = true;
    const zoom = current.count > 1 && current.distance > 0
      ? clamp(current.camera.zoom * distance / current.distance, MIN_ZOOM, MAX_ZOOM)
      : current.camera.zoom;
    updateCamera(viewport.cameraOn(event.currentTarget, zoom, current.anchor, centroid));
  };
  const endPointer = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.delete(event.pointerId);
    // A drag should not also select whatever node was under the pointer when it started.
    if (moved.current) suppressClickUntil.current = Date.now() + 250;
    if (pointers.current.size > 0) beginGesture(event.currentTarget);
    else {
      gestureRef.current = null;
      setDragging(false);
      // A press that did not drag selects the node it landed on. The pointer is captured by the
      // canvas, so the browser sends the click to the canvas rather than to the node.
      if (!moved.current) {
        const id = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".graph-node")?.dataset.id;
        if (id) setSelectedId(id);
      }
    }
  };
  const changeZoom = (amount) => updateCamera(viewport.constrain({ ...cameraRef.current, zoom: clamp(Number((cameraRef.current.zoom + amount).toFixed(2)), MIN_ZOOM, MAX_ZOOM) }));

  // Nothing is selected until the reader picks a node, so the inspector never features an arbitrary entry.
  const selected = byId.get(selectedId) ?? null;
  const activeId = hoveredId ?? selectedId;
  const activeEdges = new Set(network.edges.filter((edge) => edge.source === activeId || edge.target === activeId).map((edge) => `${edge.source}-${edge.target}`));
  const connected = new Set(network.edges.flatMap((edge) => (edge.source === activeId ? [edge.target] : edge.target === activeId ? [edge.source] : [])));
  const relations = selected ? relationsOf(selected) : [];
  const viewWidth = WIDTH / camera.zoom;
  const viewHeight = viewWidth * aspect;

  return (
    <section className="graph-workspace" style={{ "--graph-height": height }} aria-label={copy.title}>
      <div className="graph-stage">
        <div className="graph-controls" aria-label={copy.controls}>
          <button type="button" onClick={() => changeZoom(0.2)} aria-label={copy.zoomIn}>+</button>
          <button type="button" onClick={() => changeZoom(-0.2)} aria-label={copy.zoomOut}>−</button>
          <button type="button" onClick={() => updateCamera(viewport.defaultCamera())} aria-label={copy.resetView}>{Math.round(camera.zoom * 100)}%</button>
        </div>
        <div className="graph-hint">{copy.hint}</div>
        <svg
          ref={svgRef}
          className={dragging ? "is-dragging" : ""}
          viewBox={`${camera.x - viewWidth / 2} ${camera.y - viewHeight / 2} ${viewWidth} ${viewHeight}`}
          role="img"
          aria-label={copy.networkLabel(network.nodes.length, network.edges.length)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
        >
          <defs>
            <marker id="graph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
            <filter id="node-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.22" />
            </filter>
          </defs>
          <g className="graph-edges">
            {network.edges.map((edge) => {
              const source = layout.nodes[edge.source];
              const target = layout.nodes[edge.target];
              if (!source || !target) return null;
              const key = `${edge.source}-${edge.target}`;
              const tone = activeId ? (activeEdges.has(key) ? "is-active" : "is-muted") : "is-idle";
              return <line {...edgeCoordinates(source, target)} className={tone} markerEnd="url(#graph-arrow)" key={key} />;
            })}
          </g>
          <g className="graph-nodes">
            {network.nodes.map((node) => {
              const position = layout.nodes[node.id];
              if (!position) return null;
              const muted = activeId && node.id !== activeId && !connected.has(node.id);
              return (
                <g
                  data-id={node.id}
                  className={`graph-node${node.id === selectedId ? " is-selected" : ""}${muted ? " is-muted" : ""}`}
                  transform={`translate(${position.x} ${position.y})`}
                  role="button"
                  tabIndex="0"
                  aria-label={labelOf(node)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(event) => {
                    if (event.detail > 0 && Date.now() < suppressClickUntil.current) return;
                    setSelectedId(node.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  key={node.id}
                >
                  <circle r={position.radius} fill={colorOf(node)} />
                  <circle className="node-ring" r={position.radius + 5} />
                  {/* A paper without a short name is named only while it is hovered or selected. */}
                  <text y={position.radius + 17} textAnchor="middle">{node.nickname || (node.id === activeId ? nodeName(node) : "")}</text>
                </g>
              );
            })}
          </g>
        </svg>
        {legend}
        {edgesExpected && network.edges.length === 0 && <div className="graph-no-edges">{copy.noEdges}</div>}
      </div>

      <aside className="graph-inspector" aria-live="polite">
        {selected ? (
          <>
            <span className="inspector-index">{selected.index}</span>
            <h3>{nodeName(selected)}</h3>
            {/* The title is the heading already when the entry has no short name. */}
            {selected.nickname && <p>{selected.title}</p>}
            <div className="inspector-metrics">
              {metricsOf(selected).map(({ value, label }) => (
                <div key={label}><b>{value}</b><span>{label}</span></div>
              ))}
            </div>
            {relations.map(({ title, items, empty }) => (
              <RelationList title={title} items={items} empty={empty} onSelect={setSelectedId} key={title} />
            ))}
            <div className="inspector-links">
              <a href={selected.href}>{copy.viewDetails}</a>
              <a href={selected.url} target="_blank" rel="noreferrer">{copy.openExternal}</a>
            </div>
          </>
        ) : (
          <p className="inspector-empty">{copy.selectHint}</p>
        )}
      </aside>
    </section>
  );
}
