// Ember Banner Tactics — combat maths: forecasts the player can trust,
// damage with terrain, elevation, cover and the weapon triangle, follow-up
// attacks, criticals, and every skill trigger resolved in one place.

import { WEAPONS, WEAPON_TRIANGLE, FLIERS, ARMOURED } from './data-classes.js';
import { terrainAt, manhattan, adjacentAllies, alliesWithin } from './engine-grid.js';

export function triangleBonus(attacker, defender) {
  const a = WEAPONS[attacker.weapon].kind, d = WEAPONS[defender.weapon].kind;
  if (WEAPON_TRIANGLE[a] === d) return { dmg: 1, hit: 15 };
  if (WEAPON_TRIANGLE[d] === a) return { dmg: -1, hit: -15 };
  return { dmg: 0, hit: 0 };
}

function effectiveSpeed(unit, startedCombat) {
  let spd = unit.stats.spd;
  if (startedCombat && unit.skills.includes('dartingBlow')) spd += 5;
  if (unit.buffs?.spd) spd += unit.buffs.spd;
  return spd;
}

// The forecast panel and the real strike share this function, so the numbers
// the player reads are the numbers the game rolls — with every modifier
// named in `notes` so a miss always explains itself.
export function forecast(map, units, attacker, defender, opts = {}) {
  const w = WEAPONS[attacker.weapon];
  const notes = [];
  const tri = triangleBonus(attacker, defender);
  if (tri.dmg) notes.push(tri.dmg > 0 ? 'Weapon triangle +1' : 'Weapon triangle −1');
  const atkTerrain = terrainAt(map, attacker.x, attacker.y);
  const defTerrain = terrainAt(map, defender.x, defender.y);
  const elevDiff = atkTerrain.elev - defTerrain.elev;
  let power = w.magic ? attacker.stats.mag : attacker.stats.str;
  if (attacker.skills.includes('finesse') && w.kind === 'dagger') power = attacker.stats.spd;
  let dmg = power + w.might + tri.dmg;
  if (w.magic && attacker.skills.includes('tomefaire')) { dmg += 3; notes.push('Tomefaire +3'); }
  if (w.magic && attacker.skills.includes('emberMind') && ARMOURED.has(defender.cls)) { dmg += 2; notes.push('Ember Mind +2'); }
  if (attacker.skills.includes('bruteForce')) { dmg += 3; notes.push('Brute Force +3'); }
  if (attacker.skills.includes('charge')) { const c = Math.floor((opts.movedTiles || 0) / 3); if (c) { dmg += c; notes.push(`Charge +${c}`); } }
  if (attacker.skills.includes('skyDive') && elevDiff > 0) { dmg += 4; notes.push('Sky Dive +4'); }
  if (attacker.skills.includes('highGround') && atkTerrain.elev >= 2) { dmg += 2; notes.push('High Ground +2'); }
  if (attacker.skills.includes('stormLance') && opts.firstStrike) { dmg += 3; notes.push('Storm Lance +3'); }
  if (attacker.skills.includes('oathbound') && adjacentAllies(units, attacker).length) { dmg += 2; notes.push('Oathbound +2'); }
  if (attacker.buffs?.str) dmg += attacker.buffs.str;
  if (elevDiff > 0) { dmg += elevDiff; notes.push(`High ground +${elevDiff}`); }
  if (elevDiff < 0) { dmg += elevDiff; notes.push(`Low ground ${elevDiff}`); }
  if (FLIERS.has(defender.cls) && w.kind === 'bow') { dmg *= 3; notes.push('Bow vs flier ×3'); }
  const guard = w.magic ? defender.stats.res : defender.stats.def;
  let defence = guard + (opts.defending ? 0 : 0);
  if (!attacker.skills.includes('sureShot')) defence += defTerrain.def;
  if (defender.skills.includes('shieldwall') && (defTerrain.name === 'Fort' || defTerrain.name === 'Mountain')) defence += 3;
  if (defender.skills.includes('ironWall') && !w.magic) defence += 3;
  if (opts.defending && defender.skills.includes('armouredBlow')) defence += 4;
  if (defender.buffs?.def) defence += defender.buffs.def;
  if (defender.hexed) defence -= 2;
  for (const ally of adjacentAllies(units, defender)) if (ally.skills.includes('holdLine')) defence += 2;
  dmg = Math.max(0, dmg - defence);
  if (defTerrain.def && !attacker.skills.includes('sureShot')) notes.push(`${defTerrain.name} cover −${defTerrain.def}`);

  let hit = w.hit + attacker.stats.skl * 2 + tri.hit;
  if (attacker.skills.includes('bruteForce')) hit -= 10;
  if (attacker.skills.includes('deadeye') && manhattan(attacker, defender) >= 3) { hit += 15; notes.push('Deadeye +15'); }
  if (attacker.skills.includes('highGround') && atkTerrain.elev >= 2) hit += 10;
  if (attacker.skills.includes('lancebreaker') && WEAPONS[defender.weapon].kind === 'lance') hit += 20;
  for (const ally of alliesWithin(units, attacker, 2)) if (ally.skills.includes('bannerHeart')) hit += 10;
  let avoid = effectiveSpeed(defender, false) * 2 + defender.stats.skl;
  if (!attacker.skills.includes('sureShot')) avoid += defTerrain.avo;
  if (defender.skills.includes('windRider')) avoid += Math.min(12, (defender.movedThisRound || 0) * 2);
  if (defender.skills.includes('lancebreaker') && w.kind === 'lance') avoid += 20;
  hit = Math.max(0, Math.min(100, hit - avoid));

  let crit = w.crit + Math.floor(attacker.stats.skl / 2);
  if (attacker.skills.includes('swordDance') && opts.started) crit += 15;
  if (attacker.skills.includes('wrath') && attacker.hp < attacker.maxHp / 2) crit += 25;
  crit = Math.max(0, Math.min(100, crit - defender.stats.skl));

  const followUp = effectiveSpeed(attacker, opts.started) - effectiveSpeed(defender, false) >= 4;
  return { dmg, hit, crit, followUp, notes, weapon: w.name };
}

export function canCounter(map, units, attacker, defender) {
  const w = WEAPONS[defender.weapon];
  if (w.heals) return false;
  const d = manhattan(attacker, defender);
  return d >= w.range[0] && d <= w.range[1];
}

// Resolves one strike. Returns events the renderer animates: hit or miss
// (with the reason), damage, crit, and any skill that fired.
export function strike(map, units, attacker, defender, rng, opts = {}) {
  const f = forecast(map, units, attacker, defender, opts);
  const events = [];
  if (rng() * 100 >= f.hit) {
    events.push({ type: 'miss', from: attacker, to: defender, why: `${f.hit}% hit — the shot went wide` });
    return { events, killed: false, forecast: f };
  }
  let dmg = f.dmg;
  const crit = rng() * 100 < f.crit;
  if (crit) dmg *= 3;
  if (defender.skills.includes('pavise') && ['bow', 'tome'].includes(WEAPONS[attacker.weapon].kind)) dmg = Math.floor(dmg / 2);
  defender.hp -= dmg;
  events.push({ type: crit ? 'crit' : 'hit', from: attacker, to: defender, dmg });
  if (attacker.skills.includes('hexMark') && defender.hp > 0) { defender.hexed = true; events.push({ type: 'skill', name: 'Hex Mark', to: defender }); }
  if (attacker.skills.includes('soulDrain') && dmg > 0) { const heal = Math.floor(dmg / 4); attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal); events.push({ type: 'drain', to: attacker, dmg: heal }); }
  if (defender.hp <= 0 && defender.skills.includes('miracle') && !defender.miracleUsed) {
    defender.hp = 1; defender.miracleUsed = true;
    events.push({ type: 'skill', name: 'Miracle', to: defender });
  }
  const killed = defender.hp <= 0;
  if (defender.skills.includes('spearWall') && !killed && manhattan(attacker, defender) === 1) {
    attacker.hp -= 2; events.push({ type: 'recoil', to: attacker, dmg: 2 });
  }
  if (defender.skills.includes('counter') && !killed && manhattan(attacker, defender) === 1) {
    const back = Math.floor(dmg / 2); attacker.hp -= back; events.push({ type: 'recoil', to: attacker, dmg: back });
  }
  return { events, killed, forecast: f };
}

// A full exchange: attacker strikes, defender counters if able, follow-ups
// land for whoever is four or more speed faster. Vantage and Desperation
// reorder the exchange for wounded duelists.
export function resolveCombat(map, units, attacker, defender, rng, opts = {}) {
  const events = [];
  const wounded = (u) => u.hp < u.maxHp / 2;
  const defenderFirst = defender.skills.includes('vantage') && wounded(defender) && canCounter(map, units, attacker, defender);
  const desperation = attacker.skills.includes('desperation') && wounded(attacker);
  const aF = forecast(map, units, attacker, defender, { ...opts, started: true });
  const dF = canCounter(map, units, attacker, defender) ? forecast(map, units, defender, attacker, { defending: true }) : null;
  const hit = (a, d, o) => { const r = strike(map, units, a, d, rng, o); events.push(...r.events); return r; };
  let r;
  if (defenderFirst) { r = hit(defender, attacker, {}); if (attacker.hp <= 0) return finish(events, attacker, defender); }
  r = hit(attacker, defender, { ...opts, started: true, firstStrike: true });
  if (attacker.skills.includes('astraFall') && defender.hp > 0 && rng() * 100 < attacker.stats.skl) {
    events.push({ type: 'skill', name: 'Astra Fall', to: attacker });
    for (let i = 0; i < 4 && defender.hp > 0; i++) hit(attacker, defender, { ...opts, astra: true });
  }
  if (desperation && aF.followUp && defender.hp > 0) hit(attacker, defender, opts);
  if (defender.hp > 0 && dF && !defenderFirst) { hit(defender, attacker, {}); if (attacker.hp <= 0) return finish(events, attacker, defender); }
  if (!desperation && aF.followUp && defender.hp > 0) hit(attacker, defender, opts);
  if (dF && dF.followUp && attacker.hp > 0 && defender.hp > 0) hit(defender, attacker, {});
  return finish(events, attacker, defender);
}

function finish(events, attacker, defender) {
  const killed = defender.hp <= 0 ? defender : (attacker.hp <= 0 ? attacker : null);
  if (killed && killed === defender) {
    if (attacker.skills.includes('secondWind')) attacker.hp = Math.min(attacker.maxHp, attacker.hp + 4);
    if (attacker.skills.includes('lifetaker')) attacker.hp = Math.min(attacker.maxHp, attacker.hp + 8);
    if (attacker.skills.includes('pickpocket')) attacker.items.push('vulnerary');
  }
  return { events, killed, gale: killed === defender && attacker.skills.includes('galeWings') };
}
