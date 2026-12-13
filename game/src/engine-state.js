// Ember Banner Tactics — campaign and battle state: the company roster,
// initiative turn order, objectives, experience, level-ups and promotions,
// permadeath, difficulty tiers and the saved campaign.

import { CLASSES, PROMOTIONS, WEAPONS, ITEMS } from './data-classes.js';
import { CHAPTERS, buildChapterMap, OBJECTIVE_TEXT } from './data-maps.js';
import { terrainAt } from './engine-grid.js';

export const DIFFICULTIES = {
  story:  { name: 'Story',  foeLevel: -1, foeHp: 0.85, permadeathDefault: false },
  normal: { name: 'Normal', foeLevel: 0,  foeHp: 1,    permadeathDefault: true },
  hard:   { name: 'Hard',   foeLevel: 2,  foeHp: 1.15, permadeathDefault: true },
};

const ROSTER_NAMES = [
  ['bannerlord', 'Alden'], ['spearman', 'Berta'], ['archer', 'Cato'], ['cleric', 'Dove'],
  ['cavalier', 'Elke'], ['mage', 'Fenn'], ['bladeDancer', 'Gia'], ['knight', 'Haldor'],
  ['cutpurse', 'Ivo'], ['drakeRider', 'Juno'], ['brute', 'Karg'], ['skyLancer', 'Lira'],
  ['hexer', 'Mire'], ['spearman', 'Nils'],
];
const FOE_NAMES = ['Vex', 'Rusk', 'Odo', 'Sable', 'Kett', 'Marn', 'Ula', 'Bram', 'Ysolde', 'Fenris', 'Corin', 'Ashka', 'Dain', 'Morg', 'Tessa', 'Rurik'];

let nextId = 1;
export function makeUnit(cls, name, side, level, x, y, opts = {}) {
  const c = CLASSES[cls];
  const stats = { ...c.base };
  for (let i = 1; i < level; i++) {
    stats.hp += 2; stats.str += 1; stats.mag += 1; stats.skl += 1; stats.spd += 1;
    if (i % 2) { stats.def += 1; stats.res += 1; }
  }
  if (opts.hpScale) stats.hp = Math.round(stats.hp * opts.hpScale);
  return {
    id: nextId++, cls, name, side, level, x, y,
    stats, maxHp: stats.hp, hp: stats.hp,
    move: c.move, weapon: opts.weapon || c.weapon,
    skills: [...c.skills], items: ['vulnerary'],
    xp: 0, promoted: null, isLord: cls === 'bannerlord' && side === 'player',
    isBoss: !!opts.boss, isEnvoy: !!opts.envoy, acted: false, movedThisRound: 0,
    buffs: {}, hexed: false, miracleUsed: false, kills: 0,
  };
}

export function newCampaign(difficulty = 'normal', permadeath = true) {
  return {
    difficulty, permadeath, chapter: 0, unlocked: 1, gold: 1200,
    roster: ROSTER_NAMES.map(([cls, name], i) => ({ cls, name, level: 1 + Math.floor(i / 5), xp: 0, promoted: null, alive: true })),
    results: [],
  };
}

export function deployCount(chapterIndex) {
  return Math.min(10, 6 + Math.floor(chapterIndex / 3));
}

export function startBattle(campaign, chapterIndex) {
  const map = buildChapterMap(chapterIndex);
  const spec = CHAPTERS[chapterIndex];
  const diff = DIFFICULTIES[campaign.difficulty];
  const units = [];
  const alive = campaign.roster.filter(r => r.alive);
  const slots = deployCount(chapterIndex);
  const chosen = alive.slice(0, slots);
  chosen.forEach((r, i) => {
    const y = Math.min(map.h - 1, 1 + i * Math.floor(map.h / slots) || i);
    const u = makeUnit(r.cls, r.name, 'player', r.level, i % 2, Math.min(map.h - 1, y), {});
    u.rosterRef = r; u.xp = r.xp; u.promoted = r.promoted;
    if (r.promoted) applyPromotion(u, r.promoted, true);
    units.push(u);
  });
  if (spec.objective === 'escort') {
    const envoy = makeUnit('cleric', 'Envoy Sera', 'player', 5, 0, Math.floor(map.h / 2), { envoy: true, weapon: 'healStaff', hpScale: 1.35 });
    envoy.isEnvoy = true;
    units.push(envoy);
  }
  const foeLevel = Math.max(1, 1 + Math.floor(chapterIndex * 0.8) + diff.foeLevel);
  let fi = 0;
  const placeFoe = (cls, boss, bossName) => {
    for (let tries = 0; tries < 60; tries++) {
      const x = map.enemyGround.x0 + Math.floor(Math.random() * (map.enemyGround.x1 - map.enemyGround.x0 + 1));
      const y = Math.floor(Math.random() * map.h);
      if (units.some(u => u.x === x && u.y === y)) continue;
      const code = map.grid[y][x];
      if (code === 'W' || code === 'w' || code === 'd') continue;
      const u = makeUnit(cls, boss ? bossName : FOE_NAMES[fi++ % FOE_NAMES.length], 'enemy', foeLevel + (boss ? 2 : 0), x, y, { boss, hpScale: diff.foeHp });
      units.push(u);
      return u;
    }
  };
  for (const [cls, n] of spec.foes) for (let i = 0; i < n; i++) placeFoe(cls, false);
  placeFoe(spec.boss[0], true, spec.boss[1]);
  const state = {
    campaign, chapterIndex, map, spec, units, round: 1,
    order: [], turnIndex: 0, phase: 'battle', log: [],
    objectiveText: OBJECTIVE_TEXT[spec.objective],
    stats: { kills: 0, losses: 0, turns: 0, goldEarned: 0 },
  };
  beginRound(state);
  return state;
}

// Initiative order: fastest first, ties broken by skill then id. The turn
// order bar shows this queue; the active unit is always units[order[turn]].
export function beginRound(state) {
  for (const u of state.units) {
    u.acted = false; u.movedThisRound = 0; u.hexed = false; u.buffs = {};
    const t = terrainAt(state.map, u.x, u.y);
    if (u.hp > 0 && t.heals) u.hp = Math.min(u.maxHp, u.hp + t.heals);
  }
  for (const u of state.units) {
    if (u.hp <= 0) continue;
    for (const ally of state.units.filter(a => a.hp > 0 && a.side === u.side && a !== u && Math.abs(a.x - u.x) + Math.abs(a.y - u.y) <= 2)) {
      if (u.skills.includes('rallySpeed')) ally.buffs.spd = 2;
      if (u.skills.includes('rallyGuard')) ally.buffs.def = 2;
    }
  }
  state.order = state.units.filter(u => u.hp > 0)
    .sort((a, b) => b.stats.spd - a.stats.spd || b.stats.skl - a.stats.skl || a.id - b.id)
    .map(u => u.id);
  state.turnIndex = 0;
}

export function activeUnit(state) {
  while (state.turnIndex < state.order.length) {
    const u = state.units.find(x => x.id === state.order[state.turnIndex]);
    if (u && u.hp > 0 && !u.acted) return u;
    state.turnIndex++;
  }
  return null;
}

export function advanceTurn(state) {
  state.turnIndex++;
  if (!activeUnit(state)) {
    state.round++;
    beginRound(state);
  }
  return checkObjective(state);
}

export function checkObjective(state) {
  const { spec, units } = state;
  const lord = units.find(u => u.isLord);
  const envoy = units.find(u => u.isEnvoy);
  const foesAlive = units.some(u => u.side === 'enemy' && u.hp > 0);
  if (!lord || lord.hp <= 0) return { done: true, victory: false, reason: 'The Bannerlord has fallen.' };
  if (spec.objective === 'escort' && envoy && envoy.hp <= 0) return { done: true, victory: false, reason: 'The envoy did not survive.' };
  switch (spec.objective) {
    case 'rout': if (!foesAlive) return { done: true, victory: true, reason: 'Every foe is routed.' }; break;
    case 'seize': {
      const t = state.map.throne;
      if (t && lord.x === t.x && lord.y === t.y) return { done: true, victory: true, reason: 'The throne is seized.' };
      if (!foesAlive) return { done: true, victory: true, reason: 'The garrison is routed.' };
      break;
    }
    case 'defend': case 'survive':
      if (state.round > spec.rounds) return { done: true, victory: true, reason: 'The company held the line.' };
      if (!foesAlive) return { done: true, victory: true, reason: 'The attackers are routed.' };
      break;
    case 'escort': {
      const e = state.map.escape;
      if (envoy && e && envoy.x === e.x && envoy.y === e.y) return { done: true, victory: true, reason: 'The envoy reached safety.' };
      if (!foesAlive) return { done: true, victory: true, reason: 'The road is clear.' };
      break;
    }
  }
  return { done: false };
}

export function awardXp(state, unit, amount) {
  const gains = [];
  unit.xp += amount;
  while (unit.xp >= 100) {
    unit.xp -= 100; unit.level++;
    const g = { hp: 2, str: 1, mag: 1, skl: 1, spd: 1, def: 1, res: 1 };
    for (const k in g) unit.stats[k] += g[k];
    unit.maxHp += 2; unit.hp = Math.min(unit.maxHp, unit.hp + 2);
    gains.push({ unit: unit.name, level: unit.level, gains: g });
  }
  return gains;
}

export function applyPromotion(unit, promoKey, silent = false) {
  const p = PROMOTIONS[promoKey];
  if (!p) return;
  unit.promoted = promoKey;
  for (const k in p.bonus) unit.stats[k] += p.bonus[k];
  unit.maxHp += p.bonus.hp || 0; unit.hp += p.bonus.hp || 0;
  if (p.move) unit.move = p.move;
  if (!unit.skills.includes(p.skill)) unit.skills.push(p.skill);
  if (!silent) unit.level = 1;
}

export function canPromote(unit) {
  return !unit.promoted && unit.level >= 10 && CLASSES[unit.cls].promotes.length > 0;
}

export function finishBattle(state, victory) {
  const c = state.campaign;
  for (const u of state.units.filter(u => u.side === 'player' && u.rosterRef)) {
    u.rosterRef.level = u.level; u.rosterRef.xp = u.xp; u.rosterRef.promoted = u.promoted;
    if (u.hp <= 0 && c.permadeath) u.rosterRef.alive = false;
  }
  if (victory) {
    c.results[state.chapterIndex] = { victory: true, rounds: state.round, kills: state.stats.kills };
    c.unlocked = Math.max(c.unlocked, state.chapterIndex + 2);
    c.gold += 300 + state.chapterIndex * 50 + state.stats.goldEarned;
  }
  return c;
}

export function saveCampaign(campaign) {
  try { localStorage.setItem('ember-banner-campaign', JSON.stringify(campaign)); } catch { /* hosted pages may block storage */ }
}
export function loadCampaign() {
  try { const raw = localStorage.getItem('ember-banner-campaign'); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
