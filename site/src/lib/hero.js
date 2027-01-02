// The home hero shows the paper citation network behind the headline. The graph page's layout is
// mirrored when useful and the most-cited papers are spread evenly over the visible right side.
import { clamp, layoutNetwork } from "./layout.js";

const LAYOUT_WIDTH = 920;
const LAYOUT_HEIGHT = 620;
export const HERO_WIDTH = 1040;
export const HERO_HEIGHT = 560;
const STRETCH = HERO_WIDTH / LAYOUT_WIDTH;
// The headline covers the network left of this x.
const HEADLINE_EDGE = 150;
export const HUB_COUNT = 12;
// How many of those hub slots the fastest-growing young projects can take in the star landscape.
const RISING_HUBS = 3;
// Where the labeled hubs may sit: right of the headline, with room for a label under each node.
const HUB_AREA = { left: HEADLINE_EDGE + 40, right: 860, top: 80, bottom: 510 };
const RELAX_ROUNDS = 6;
const SAMPLE_STEP = 8;
// How far a hub's move carries the nodes around it.
const FOLLOW_RADIUS = 80;

export function buildHeroNetwork(items, edges) {
  const incoming = new Map();
  for (const edge of edges) incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
  // A node may carry its own weight — the projects bring their star count — and is otherwise sized
  // by how much it is cited in the collection.
  const weightOf = (node) => node.weight ?? incoming.get(node.id) ?? 0;
  // The layout returns positions by id; each node keeps its id and its label.
  const byId = new Map(items.map((item) => [item.id, item]));
  const positions = layoutNetwork(items.map((item) => ({ ...item, weight: weightOf(item) })), edges, { height: LAYOUT_HEIGHT });
  const laidOut = [...positions].map(([id, { x, y, radius }]) => ({ ...byId.get(id), id, x, y, radius }));
  // A hub carries its name under the circle, so only nodes with a short name are chosen. Hubs are
  // the biggest circles; a node with a growth score — the young projects of the star landscape —
  // can also take one of the last hub slots by growing fast, so the teaser shows this year's
  // shapes and not only the all-time leaders. Papers carry no growth score: all twelve of their
  // hub slots stay with the most-cited.
  const ranked = laidOut.filter((node) => node.nickname).sort((a, b) => b.radius - a.radius || (a.id < b.id ? -1 : 1));
  const rising = ranked.filter((node) => node.growth > 0).sort((a, b) => b.growth - a.growth || (a.id < b.id ? -1 : 1));
  const hubIds = new Set();
  for (const node of ranked) {
    if (hubIds.size >= HUB_COUNT - Math.min(rising.length, RISING_HUBS)) break;
    hubIds.add(node.id);
  }
  for (const node of rising) {
    if (hubIds.size >= HUB_COUNT) break;
    hubIds.add(node.id);
  }
  for (const node of ranked) {
    if (hubIds.size >= HUB_COUNT) break;
    hubIds.add(node.id);
  }
  // Mirror the layout when that moves more hub weight out from under the headline.
  const visible = (xOf) => laidOut.filter((node) => hubIds.has(node.id) && xOf(node) > HEADLINE_EDGE).reduce((sum, node) => sum + weightOf(node), 0);
  const mirrored = visible((node) => LAYOUT_WIDTH - node.x) > visible((node) => node.x);
  const nodes = laidOut.map((node) => ({ ...node, x: mirrored ? LAYOUT_WIDTH - node.x : node.x }));
  spreadHubs(nodes, hubIds);
  return { nodes: nodes.map((node) => ({ ...node, x: node.x * STRETCH })), hubIds: [...hubIds] };
}

// Lloyd relaxation: each hub moves to the center of the part of the hub area nearest to it, which
// spreads the hubs evenly while keeping their arrangement. Every other node follows nearby hubs,
// so the network stretches instead of tearing.
function spreadHubs(nodes, hubIds) {
  const hubs = nodes.filter((node) => hubIds.has(node.id));
  // A collection without an entry that carries a short name has no hub to spread: the layout stands.
  if (!hubs.length) return;
  const start = hubs.map(({ x, y }) => ({ x, y }));
  const samples = [];
  for (let x = HUB_AREA.left; x <= HUB_AREA.right; x += SAMPLE_STEP) {
    for (let y = HUB_AREA.top; y <= HUB_AREA.bottom; y += SAMPLE_STEP) samples.push([x, y]);
  }
  for (const hub of hubs) {
    hub.x = clamp(hub.x, HUB_AREA.left, HUB_AREA.right);
    hub.y = clamp(hub.y, HUB_AREA.top, HUB_AREA.bottom);
  }
  for (let round = 0; round < RELAX_ROUNDS; round += 1) {
    const cells = hubs.map(() => ({ x: 0, y: 0, count: 0 }));
    for (const [x, y] of samples) {
      let nearest = 0;
      let best = Infinity;
      hubs.forEach((hub, index) => {
        const distance = (hub.x - x) ** 2 + (hub.y - y) ** 2;
        if (distance < best) {
          nearest = index;
          best = distance;
        }
      });
      cells[nearest].x += x;
      cells[nearest].y += y;
      cells[nearest].count += 1;
    }
    hubs.forEach((hub, index) => {
      if (!cells[index].count) return;
      hub.x = cells[index].x / cells[index].count;
      hub.y = cells[index].y / cells[index].count;
    });
  }
  for (const node of nodes) {
    if (hubIds.has(node.id)) continue;
    let dx = 0;
    let dy = 0;
    let total = 0;
    hubs.forEach((hub, index) => {
      const weight = 1 / ((start[index].x - node.x) ** 2 + (start[index].y - node.y) ** 2 + FOLLOW_RADIUS ** 2);
      dx += (hub.x - start[index].x) * weight;
      dy += (hub.y - start[index].y) * weight;
      total += weight;
    });
    node.x = clamp(node.x + dx / total, 24, LAYOUT_WIDTH - 24);
    node.y = clamp(node.y + dy / total, 40, HERO_HEIGHT);
  }
}
