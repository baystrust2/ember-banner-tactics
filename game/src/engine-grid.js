// Ember Banner Tactics — grid rules: terrain costs, movement reach,
// pathfinding and attack ranges. Pure functions over the battlefield;
// the same code drives the player's overlays and the enemy AI.

import { TERRAIN } from './data-maps.js';
import { FLIERS, WEAPONS } from './data-classes.js';

export const key = (x, y) => x + ',' + y;
export const inBounds = (map, x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h;
export const terrainAt = (map, x, y) => TERRAIN[map.grid[y][x]];
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function moveCost(map, unit, x, y) {
  if (!inBounds(map, x, y)) return Infinity;
  const code = map.grid[y][x];
  if (FLIERS.has(unit.cls)) return code === 'W' ? Infinity : 1;
  let cost = TERRAIN[code].cost;
  if (code === 'd') cost = unit.skills.includes('locktouch') ? 1 : 3; // doors can be forced, cutpurses slip through
  if (code === 'f' && unit.skills.includes('forestStride')) cost = 1;
  if (code === 'm' && unit.skills.includes('mountainGoat')) cost = 2;
  return cost;
}

// Dijkstra over the grid: every tile the unit can end its move on, with the
// cheapest cost and the parent tile for path drawing. Enemy-occupied tiles
// block passage; ally tiles can be crossed but not stopped on.
export function reachableTiles(map, unit, units) {
  const occupied = new Map();
  for (const u of units) if (u.hp > 0) occupied.set(key(u.x, u.y), u);
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const parent = new Map();
  const queue = [{ x: unit.x, y: unit.y, c: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.c - b.c);
    const cur = queue.shift();
    if (cur.c > (dist.get(key(cur.x, cur.y)) ?? Infinity)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const step = moveCost(map, unit, nx, ny);
      if (!Number.isFinite(step)) continue;
      const occ = occupied.get(key(nx, ny));
      if (occ && occ.side !== unit.side) continue;
      const nc = cur.c + step;
      if (nc > unit.move) continue;
      if (nc < (dist.get(key(nx, ny)) ?? Infinity)) {
        dist.set(key(nx, ny), nc);
        parent.set(key(nx, ny), key(cur.x, cur.y));
        queue.push({ x: nx, y: ny, c: nc });
      }
    }
  }
  const stops = new Map();
  for (const [k, c] of dist) {
    const occ = occupied.get(k);
    if (occ && occ !== unit) continue;
    const [x, y] = k.split(',').map(Number);
    stops.set(k, { x, y, cost: c });
  }
  return { stops, parent };
}

export function pathTo(reach, unit, tx, ty) {
  const path = [];
  let k = key(tx, ty);
  if (!reach.stops.has(k)) return path;
  while (k !== key(unit.x, unit.y)) {
    const [x, y] = k.split(',').map(Number);
    path.unshift({ x, y });
    k = reach.parent.get(k);
    if (!k) break;
  }
  path.unshift({ x: unit.x, y: unit.y });
  return path;
}

// Every tile a unit standing on `from` could strike with its weapon.
export function attackTilesFrom(map, unit, from) {
  const w = WEAPONS[unit.weapon];
  const out = [];
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= w.range[0] && d <= w.range[1]) out.push({ x, y });
  }
  return out;
}

// The full red overlay: union of attack tiles from every reachable stop.
export function threatTiles(map, unit, reach) {
  const set = new Set();
  for (const stop of reach.stops.values()) {
    for (const t of attackTilesFrom(map, unit, stop)) set.add(key(t.x, t.y));
  }
  return set;
}

export function unitAt(units, x, y) {
  return units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
}

export function adjacentAllies(units, unit) {
  return units.filter(u => u.hp > 0 && u.side === unit.side && u !== unit && manhattan(u, unit) === 1);
}

export function alliesWithin(units, unit, radius) {
  return units.filter(u => u.hp > 0 && u.side === unit.side && u !== unit && manhattan(u, unit) <= radius);
}
