// Deterministic layouts for the citation graph, the code-link graph, and the home hero.
// Nothing here is random, so the same data always produces the same picture.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

// A node without a weight (and one with a negative one) is drawn at the smallest size, not at NaN.
export const radiusFor = (weight) => 10 + Math.sqrt(Math.max(weight ?? 0, 0)) * 2.6;

// The box a node's label needs around it, so labels do not land on top of each other. A node
// without a nickname (a project record without a name) has no label to make room for; validate.mjs
// reports the record, where it used to be the build that stopped here.
const labelBox = (node) => ({
  halfWidth: Math.max(node.radius + 12, String(node.nickname ?? "").length * 3.6 + 12),
  halfHeight: node.radius + 16,
});

// A canvas that grows with the node count, so every label finds a free slot.
export const graphHeight = (count) => Math.max(760, Math.round(600 * Math.sqrt(count / 26)));

// nodes: [{ id, nickname, weight }]; edges: [{ source, target }]. Returns Map(id → { x, y, radius }).
export function layoutNetwork(nodes, edges, { width = 920, height = graphHeight(nodes.length), roomy = true } = {}) {
  const seed = Math.min(width, height) / 2;
  const placed = nodes.map((node, index) => {
    const ring = seed * Math.sqrt((index + 0.5) / nodes.length);
    const angle = index * GOLDEN_ANGLE;
    return { ...node, x: width / 2 + Math.cos(angle) * ring, y: height / 2 + Math.sin(angle) * ring, vx: 0, vy: 0, radius: radiusFor(node.weight) };
  });
  const byId = new Map(placed.map((node) => [node.id, node]));
  const links = edges.filter((edge) => byId.has(edge.source) && byId.has(edge.target)).map((edge) => [byId.get(edge.source), byId.get(edge.target)]);
  const strength = new Map(placed.map((node) => [node, 1]));
  for (const [a, b] of links) {
    strength.set(a, strength.get(a) + 1);
    strength.set(b, strength.get(b) + 1);
  }

  const area = width * height;
  const idealGap = roomy ? Math.sqrt(area / Math.max(nodes.length, 1)) * 0.62 : 150;
  const steps = 420;
  for (let step = 0; step < steps; step += 1) {
    const heat = 1 - step / steps;
    for (let i = 0; i < placed.length; i += 1) {
      const a = placed[i];
      for (let j = i + 1; j < placed.length; j += 1) {
        const b = placed[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const squared = dx * dx + dy * dy;
        if (squared < 1) {
          // Coincident nodes separate along a direction given by their indexes.
          const angle = ((i * 31 + j * 17) % 360) * (Math.PI / 180);
          dx = Math.cos(angle);
          dy = Math.sin(angle);
        }
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const push = Math.min(6, ((roomy ? 26000 : 11000) / Math.max(squared, 1)) * heat);
        const fx = (dx / distance) * push;
        const fy = (dy / distance) * push;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }
    for (const [a, b] of links) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.max(Math.hypot(dx, dy), 1);
      // Busy hubs pull less on each neighbor, so they stay near the middle of the nodes around them.
      const spring = 0.014 / Math.sqrt(Math.max(strength.get(a), strength.get(b)));
      const pull = (distance - idealGap) * spring * heat;
      const fx = (dx / distance) * pull;
      const fy = (dy / distance) * pull;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }
    for (const node of placed) {
      node.vx += (width / 2 - node.x) * 0.0016 * heat;
      node.vy += (height / 2 - node.y) * 0.0024 * heat;
      node.vx *= 0.78;
      node.vy *= 0.78;
      node.x = clamp(node.x + node.vx, 70, width - 70);
      node.y = clamp(node.y + node.vy, 62, height - 62);
    }
  }

  if (roomy) {
    // Push overlapping label boxes apart, then move any that still overlap to the nearest free spot.
    for (let pass = 0; pass < 240; pass += 1) {
      let overlaps = 0;
      for (let i = 0; i < placed.length; i += 1) {
        for (let j = i + 1; j < placed.length; j += 1) {
          const a = placed[i];
          const b = placed[j];
          const boxA = labelBox(a);
          const boxB = labelBox(b);
          const overlapX = boxA.halfWidth + boxB.halfWidth - Math.abs(b.x - a.x);
          const overlapY = boxA.halfHeight + boxB.halfHeight - Math.abs(b.y - a.y);
          if (overlapX <= 0 || overlapY <= 0) continue;
          overlaps += 1;
          if (overlapX < overlapY) {
            const shift = (Math.sign(b.x - a.x) || 1) * (overlapX + 0.5) / 2;
            a.x -= shift;
            b.x += shift;
          } else {
            const shift = (Math.sign(b.y - a.y) || 1) * (overlapY + 0.5) / 2;
            a.y -= shift;
            b.y += shift;
          }
        }
      }
      for (const node of placed) {
        const box = labelBox(node);
        node.x = clamp(node.x, box.halfWidth + 24, width - box.halfWidth - 24);
        node.y = clamp(node.y, box.halfHeight + 50, height - box.halfHeight - 80);
      }
      if (overlaps === 0) break;
    }
    const settled = [];
    const fits = (node, x, y) => {
      const box = labelBox(node);
      return settled.every((other) => {
        const otherBox = labelBox(other);
        return Math.abs(x - other.x) >= box.halfWidth + otherBox.halfWidth
          || Math.abs(y - other.y) >= box.halfHeight + otherBox.halfHeight;
      });
    };
    // Largest footprints choose first, so long labels are not squeezed out by small circles.
    for (const node of [...placed].sort((a, b) => labelBox(b).halfWidth * labelBox(b).halfHeight - labelBox(a).halfWidth * labelBox(a).halfHeight || (a.id < b.id ? -1 : 1))) {
      if (!fits(node, node.x, node.y)) {
        const box = labelBox(node);
        let best = null;
        for (let x = box.halfWidth + 24; x <= width - box.halfWidth - 24; x += 10) {
          for (let y = box.halfHeight + 50; y <= height - box.halfHeight - 80; y += 10) {
            const distance = (x - node.x) ** 2 + (y - node.y) ** 2;
            if (best && distance >= best.distance) continue;
            if (fits(node, x, y)) best = { x, y, distance };
          }
        }
        if (best) {
          node.x = best.x;
          node.y = best.y;
        }
      }
      settled.push(node);
    }
  }
  return new Map(placed.map(({ id, x, y, radius }) => [id, { x, y, radius }]));
}

// ---------- camera ----------

// visibleHeightOf(zoom) gives the canvas height the element shows at a zoom; the canvas is
// wider or taller than the element, so that height follows the element's own shape.
export function createViewport(width, height, visibleHeightOf = (zoom) => height / zoom) {
  const defaultCamera = () => ({ x: width / 2, y: height / 2, zoom: 1 });
  // At least this much of the canvas stays in view on each side, whatever the zoom.
  const margin = 72;
  const constrain = (camera) => ({
    ...camera,
    x: clamp(camera.x, margin - width / camera.zoom / 2, width - margin + width / camera.zoom / 2),
    y: clamp(camera.y, margin - visibleHeightOf(camera.zoom) / 2, height - margin + visibleHeightOf(camera.zoom) / 2),
  });
  const scaleOf = (element, zoom) => {
    const bounds = element.getBoundingClientRect();
    return Math.max(width / zoom / Math.max(bounds.width, 1), height / zoom / Math.max(bounds.height, 1));
  };
  // The canvas point under a client-space point, and the camera that puts a canvas point under it.
  const pointAt = (element, camera, client) => {
    const bounds = element.getBoundingClientRect();
    const scale = scaleOf(element, camera.zoom);
    return { x: camera.x + (client.x - bounds.left - bounds.width / 2) * scale, y: camera.y + (client.y - bounds.top - bounds.height / 2) * scale };
  };
  const cameraOn = (element, zoom, anchor, client) => {
    const bounds = element.getBoundingClientRect();
    const scale = scaleOf(element, zoom);
    return constrain({ zoom, x: anchor.x - (client.x - bounds.left - bounds.width / 2) * scale, y: anchor.y - (client.y - bounds.top - bounds.height / 2) * scale });
  };
  return { defaultCamera, constrain, pointAt, cameraOn };
}
