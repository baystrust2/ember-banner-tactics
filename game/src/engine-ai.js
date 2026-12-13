// Ember Banner Tactics — the enemy commander. For each unit it scores every
// reachable tile against every target it could strike from there, weighing
// expected damage, kills, counter risk and terrain cover, then picks the
// best plan. Clerics heal the most wounded ally instead; bosses hold their
// ground until the company closes in.

import { WEAPONS } from './data-classes.js';
import { reachableTiles, attackTilesFrom, terrainAt, manhattan, unitAt } from './engine-grid.js';
import { forecast, canCounter } from './engine-combat.js';

function scorePlan(map, units, unit, stop, target) {
  const ghost = { ...unit, x: stop.x, y: stop.y };
  const f = forecast(map, units, ghost, target, { movedTiles: stop.cost, started: true });
  let score = (f.dmg * f.hit) / 100 * 2 + (f.crit * f.dmg) / 50;
  if (f.dmg >= target.hp) score += 60;                       // a kill is worth a fortune
  if (target.isLord) score += 8;                             // pressure the Bannerlord, never suicide for him
  if (target.isEnvoy) score += 10;                           // and the envoy
  if (unit.isLord) {
    // The Bannerlord fights from behind the line: every foe left within
    // striking distance of the destination is a risk to the whole map.
    for (const foe of units.filter(u => u.hp > 0 && u.side !== unit.side)) {
      if (manhattan(stop, foe) <= 4) score -= 14;
    }
  }
  if (canCounter(map, units, ghost, target)) {
    const back = forecast(map, units, target, ghost, { defending: true });
    score -= (back.dmg * back.hit) / 100 * 1.4;              // fear the counter
    if (back.dmg >= unit.hp) score -= 45;                    // never trade into death cheaply
  }
  const t = terrainAt(map, stop.x, stop.y);
  score += t.def * 3 + t.avo / 8 + t.elev * 2;               // prefer cover and high ground
  // Spread the damage: a target already ringed by allies is a worse pick
  // than a fresh one, which keeps fights from collapsing into focus-fire.
  const ringed = units.filter(u => u.hp > 0 && u.side === unit.side && u !== unit && manhattan(u, target) <= 2).length;
  score -= Math.max(0, ringed - 1) * 6;
  return score;
}

export function planUnitTurn(map, units, unit, state) {
  const reach = reachableTiles(map, unit, units);
  const foes = units.filter(u => u.hp > 0 && u.side !== unit.side);
  const w = WEAPONS[unit.weapon];

  // The envoy's only job is reaching the escape tile alive: run for it,
  // hugging cover and keeping clear of every foe.
  if (unit.isEnvoy && map.escape) {
    let best = { type: 'wait', stop: { x: unit.x, y: unit.y, cost: 0 }, score: -Infinity };
    for (const stop of reach.stops.values()) {
      const t = terrainAt(map, stop.x, stop.y);
      let score = -manhattan(stop, map.escape) * 6 + t.def * 3 + t.avo / 6;
      for (const foe of foes) { const d = manhattan(stop, foe); if (d <= 5) score -= (6 - d) * 7; }
      if (score > best.score) best = { type: 'wait', stop, score };
    }
    return best;
  }

  if (w.heals) {
    let best = null;
    for (const stop of reach.stops.values()) {
      for (const ally of units.filter(u => u.hp > 0 && u.side === unit.side && u !== unit)) {
        const d = manhattan(stop, ally);
        if (d >= w.range[0] && d <= w.range[1] && ally.hp < ally.maxHp) {
          const score = (ally.maxHp - ally.hp) + (ally.isLord ? 20 : 0);
          if (!best || score > best.score) best = { type: 'heal', stop, target: ally, score };
        }
      }
    }
    if (best) return best;
  }

  let best = null;
  for (const stop of reach.stops.values()) {
    const tiles = new Set(attackTilesFrom(map, unit, stop).map(t => t.x + ',' + t.y));
    for (const foe of foes) {
      if (!tiles.has(foe.x + ',' + foe.y)) continue;
      const score = scorePlan(map, units, unit, stop, foe);
      if (!best || score > best.score) best = { type: 'attack', stop, target: foe, score };
    }
  }
  if (best && best.score > -30) return best;

  // No attack in reach: advance toward the nearest foe, ending on the best
  // cover available. Bosses stay put until someone comes within 4 tiles.
  // On seize maps the Bannerlord marches on the throne itself once the way
  // is open, because only the lord's hand on the seat ends the chapter.
  const nearest = foes.reduce((a, b) => (manhattan(unit, a) <= manhattan(unit, b) ? a : b), foes[0]);
  const goal = (unit.isLord && map.throne) ? map.throne : nearest;
  if (unit.isBoss && nearest && manhattan(unit, nearest) > 4) return { type: 'wait', stop: { x: unit.x, y: unit.y, cost: 0 } };
  if (unit.hp < unit.maxHp * 0.3 && !unit.isBoss) {
    const fort = [...reach.stops.values()].find(s => terrainAt(map, s.x, s.y).heals);
    if (fort) return { type: 'wait', stop: fort };
  }
  let advance = { type: 'wait', stop: { x: unit.x, y: unit.y, cost: 0 }, score: -Infinity };
  for (const stop of reach.stops.values()) {
    if (!nearest) break;
    const t = terrainAt(map, stop.x, stop.y);
    let score = -manhattan(stop, goal) * 4 + t.def * 3 + t.avo / 8;
    if (unit.isLord && map.throne && stop.x === map.throne.x && stop.y === map.throne.y) score += 200;
    if (unit.isLord) {
      // Keep a screen of allies between the Bannerlord and the enemy:
      // prefer tiles near allies, shun tiles any foe can reach next turn.
      for (const foe of foes) if (manhattan(stop, foe) <= 5) score -= 10;
      for (const ally of units.filter(u => u.hp > 0 && u.side === unit.side && u !== unit)) {
        if (manhattan(stop, ally) <= 2) score += 5;
      }
    }
    if (score > advance.score) advance = { type: 'wait', stop, score };
  }
  return advance;
}

// The same planner drives the headless auto-player in tests, flipped to the
// player's side, so a simulated battle exercises the real rules.
export function planAutoPlayerTurn(map, units, unit, state) {
  return planUnitTurn(map, units, unit, state);
}
