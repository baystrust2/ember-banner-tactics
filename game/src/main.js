// Ember Banner Tactics — game controller: screens (title, campaign, battle,
// victory), the initiative battle flow, player action menus, enemy turns
// with animation, promotions between chapters, and screenshot staging.

import { CLASSES, PROMOTIONS, WEAPONS, ITEMS, SKILLS } from './data-classes.js';
import { CHAPTERS } from './data-maps.js';
import { reachableTiles, threatTiles, pathTo, attackTilesFrom, unitAt, key, terrainAt } from './engine-grid.js';
import { forecast, resolveCombat, canCounter } from './engine-combat.js';
import { planUnitTurn } from './engine-ai.js';
import { newCampaign, startBattle, activeUnit, advanceTurn, checkObjective, awardXp, applyPromotion, canPromote, finishBattle, saveCampaign, loadCampaign, DIFFICULTIES } from './engine-state.js';
import { drawBoard, TILE } from './render-board.js';
import { renderTopBar, renderTurnOrder, unitCardHtml, forecastHtml, renderLog, renderCampaign, classNameOf, esc } from './render-ui.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';

const el = (id) => document.getElementById(id);
const canvas = el('board');
const ctx = canvas.getContext('2d');

let campaign = loadCampaign() || newCampaign('normal', true);
let state = null;
let mode = 'title';           // title | campaign | battle | over
let selected = null;          // unit whose move overlay is shown
let reach = null, threat = null, hoverPath = null;
let cursor = { x: 0, y: 0 };
let pending = null;           // {type:'move'|'attack'|'heal', ...} awaiting confirm
let anim = null;              // {unit, path, px, py, t, onDone}
let floaters = [];
let log = [];
let busy = false;             // enemy turn or animation in progress
let pendingPromotions = [];

function say(text) { log.push(text); renderLog(log); }
function floater(x, y, text, color = '#fff') { floaters.push({ x, y, text, color, age: 0 }); }

function showScreen(name) {
  mode = name;
  for (const id of ['screen-title', 'screen-campaign', 'screen-battle']) el(id).classList.toggle('hidden', id !== 'screen-' + name);
  if (name === 'campaign') renderCampaign(campaign, startChapter);
}

function startChapter(index) {
  state = startBattle(campaign, index);
  canvas.width = state.map.w * TILE;
  canvas.height = state.map.h * TILE;
  log = [`${state.spec.name}: ${state.objectiveText}.`];
  pendingPromotions = [];
  showScreen('battle');
  say(`Round 1 — ${activeUnit(state)?.name || ''} moves first (fastest acts first).`);
  beginPlayerTurn();
}

function refreshPanels(inspectUnit) {
  if (!state) return;
  renderTopBar(state);
  renderTurnOrder(state, activeUnit(state));
  const shown = inspectUnit || pending?.target || selected || activeUnit(state);
  el('unit-panel').innerHTML = unitCardHtml(state, shown);
  renderLog(log);
}

function selectUnit(unit) {
  selected = unit;
  reach = unit ? reachableTiles(state.map, unit, state.units) : null;
  threat = unit && !WEAPONS[unit.weapon].heals ? threatTiles(state.map, unit, reach) : null;
  hoverPath = null;
  sfx.select();
  refreshPanels(unit);
}

function beginPlayerTurn() {
  const active = activeUnit(state);
  if (!active) return;
  cursor = { x: active.x, y: active.y };
  if (active.side === 'enemy' || active.isEnvoy) { runAiTurn(active); return; }
  selectUnit(active);
  el('action-bar').innerHTML = `<span class="hint">${esc(active.name)} to move — click a blue tile, then attack, heal, use an item or wait. Red tiles are in weapon range.</span>`;
  refreshPanels(active);
}

function animateMove(unit, path, onDone) {
  if (!path || path.length < 2) { onDone && onDone(); return; }
  anim = { unit, path, seg: 0, t: 0, px: path[0].x * TILE + TILE / 2, py: path[0].y * TILE + TILE / 2, onDone };
  sfx.move();
}

function finishUnitTurn(unit) {
  if (state.map.grid[unit.y][unit.x] === 'd') { state.map.grid[unit.y][unit.x] = '.'; say(`${unit.name} forces the door open.`); }
  unit.acted = true;
  const result = advanceTurn(state);
  if (result.done) return endBattle(result);
  const next = activeUnit(state);
  if (next && next.side === 'player' && !next.isEnvoy) beginPlayerTurn();
  else if (next) runAiTurn(next);
}

function applyCombatEvents(result, attacker, defender) {
  for (const ev of result.events) {
    if (ev.type === 'hit' || ev.type === 'crit') {
      floater(ev.to.x, ev.to.y, `-${ev.dmg}${ev.type === 'crit' ? ' CRIT' : ''}`, ev.type === 'crit' ? '#ffd740' : '#ff8a80');
      ev.type === 'crit' ? sfx.crit() : sfx.hit();
      say(`${ev.from.name} hits ${ev.to.name} for ${ev.dmg}${ev.type === 'crit' ? ' (critical!)' : ''}.`);
    } else if (ev.type === 'miss') {
      floater(ev.to.x, ev.to.y, 'MISS', '#bcd6ff'); sfx.miss();
      say(`${ev.from.name} misses ${ev.to.name} — ${ev.why}.`);
    } else if (ev.type === 'skill') { floater(ev.to.x, ev.to.y, ev.name, '#d1b3ff'); say(`${ev.name} triggers!`); }
    else if (ev.type === 'drain') { floater(ev.to.x, ev.to.y, `+${ev.dmg}`, '#8be28b'); }
    else if (ev.type === 'recoil') { floater(ev.to.x, ev.to.y, `-${ev.dmg}`, '#ffb74d'); }
  }
  if (result.killed) {
    const dead = result.killed;
    floater(dead.x, dead.y, 'FALLEN', '#fff');
    say(`${dead.name} has fallen.`);
    if (dead.side === 'enemy') state.stats.kills++; else state.stats.losses++;
    if (attacker.side === 'player' && dead.side === 'enemy') {
      attacker.kills++;
      const gains = awardXp(state, attacker, dead.isBoss ? 60 : 30);
      for (const g of gains) { floater(attacker.x, attacker.y, `Lv ${g.level}!`, '#ffe27a'); sfx.levelUp(); say(`${g.unit} reaches level ${g.level}!`); }
      if (canPromote(attacker)) pendingPromotions.push(attacker);
    }
  } else if (attacker.side === 'player') {
    awardXp(state, attacker, 10);
  }
}

function doAttack(attacker, defender, movedTiles) {
  const result = resolveCombat(state.map, state.units, attacker, defender, Math.random, { movedTiles });
  applyCombatEvents(result, attacker, defender);
  refreshPanels(attacker);
  setTimeout(() => {
    if (result.gale && attacker.hp > 0) { say(`${attacker.name} moves again (Gale Wings)!`); selectUnit(attacker); busy = false; return; }
    finishUnitTurn(attacker);
  }, 650);
}

function doHeal(healer, target) {
  const w = WEAPONS[healer.weapon];
  let amount = w.heals + (healer.skills.includes('gentleHands') ? 5 : 0);
  target.hp = Math.min(target.maxHp, target.hp + amount);
  floater(target.x, target.y, `+${amount}`, '#8be28b'); sfx.heal();
  say(`${healer.name} heals ${target.name} for ${amount}.`);
  awardXp(state, healer, 15);
  refreshPanels(healer);
  setTimeout(() => finishUnitTurn(healer), 450);
}

function runAiTurn(unit) {
  busy = true;
  selectUnit(unit);
  el('action-bar').innerHTML = `<span class="hint">Enemy turn — ${esc(unit.name)} (${esc(classNameOf(unit))}) is acting…</span>`;
  refreshPanels(unit);
  setTimeout(() => {
    const plan = planUnitTurn(state.map, state.units, unit, state);
    const reachNow = reachableTiles(state.map, unit, state.units);
    const path = pathTo(reachNow, unit, plan.stop.x, plan.stop.y);
    animateMove(unit, path, () => {
      unit.movedThisRound = plan.stop.cost || 0;
      unit.x = plan.stop.x; unit.y = plan.stop.y;
      if (plan.type === 'attack' && plan.target.hp > 0) doAttack(unit, plan.target, plan.stop.cost || 0);
      else if (plan.type === 'heal') doHeal(unit, plan.target);
      else { say(`${unit.name} waits.`); setTimeout(() => finishUnitTurn(unit), 250); }
      busy = false;
    });
  }, 420);
}

function actionMenuFor(unit, dest) {
  const w = WEAPONS[unit.weapon];
  const targets = [];
  const tiles = new Set(attackTilesFrom(state.map, unit, dest).map(t => key(t.x, t.y)));
  for (const u of state.units) {
    if (u.hp <= 0 || !tiles.has(key(u.x, u.y))) continue;
    if (w.heals && u.side === unit.side && u !== unit && u.hp < u.maxHp) targets.push({ kind: 'heal', unit: u });
    if (!w.heals && u.side !== unit.side) targets.push({ kind: 'attack', unit: u });
  }
  const items = unit.items.map((it, i) => `<button data-act="item" data-i="${i}">${ITEMS[it].name} (+${ITEMS[it].heals} HP)</button>`).join('');
  el('action-bar').innerHTML =
    targets.map((t, i) => `<button data-act="${t.kind}" data-i="${i}">${t.kind === 'attack' ? '⚔ Attack' : '✚ Heal'} ${esc(t.unit.name)}</button>`).join('') +
    items +
    `<button data-act="visit" ${['v', 'c', 'd'].includes(state.map.grid[dest.y][dest.x]) ? '' : 'disabled'}>Visit / Open</button>` +
    `<button data-act="wait">Wait</button><button data-act="cancel">Cancel move</button>`;
  el('action-bar').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    if (act === 'cancel') { unit.x = pending.from.x; unit.y = pending.from.y; pending = null; selectUnit(unit); beginPlayerTurn(); return; }
    if (act === 'wait') { pending = null; finishUnitTurn(unit); return; }
    if (act === 'item') {
      const it = ITEMS[unit.items[+btn.dataset.i]];
      unit.items.splice(+btn.dataset.i, 1);
      unit.hp = Math.min(unit.maxHp, unit.hp + it.heals);
      if (it.buff) unit.buffs.str = it.buff.str;
      floater(unit.x, unit.y, `+${it.heals}`, '#8be28b'); sfx.heal();
      say(`${unit.name} uses a ${it.name}.`);
      pending = null; refreshPanels(unit); setTimeout(() => finishUnitTurn(unit), 400); return;
    }
    if (act === 'visit') {
      const code = state.map.grid[dest.y][dest.x];
      if (code === 'v') { state.stats.goldEarned += 200; floater(dest.x, dest.y, '+200g', '#ffe27a'); say('The village thanks the company: +200 gold.'); state.map.grid[dest.y][dest.x] = '.'; }
      if (code === 'c') { unit.items.push('elixir'); floater(dest.x, dest.y, 'Elixir!', '#ffe27a'); say(`${unit.name} opens the chest: an Elixir!`); state.map.grid[dest.y][dest.x] = '.'; }
      if (code === 'd') { state.map.grid[dest.y][dest.x] = '.'; say(`${unit.name} opens the door.`); }
      pending = null; refreshPanels(unit); setTimeout(() => finishUnitTurn(unit), 400); return;
    }
    const t = targets[+btn.dataset.i];
    if (t.kind === 'heal') { pending = null; doHeal(unit, t.unit); return; }
    // Attack: show the forecast and ask for confirmation.
    const moved = pending.moved;
    const ghost = { ...unit, x: dest.x, y: dest.y };
    const aF = forecast(state.map, state.units, ghost, t.unit, { movedTiles: moved, started: true });
    const dF = canCounter(state.map, state.units, ghost, t.unit) ? forecast(state.map, state.units, t.unit, ghost, { defending: true }) : null;
    el('unit-panel').innerHTML = forecastHtml(unit, t.unit, aF, dF);
    el('action-bar').innerHTML = `<button data-act="confirm">Confirm attack</button><button data-act="back">Back</button>`;
    el('action-bar').querySelector('[data-act="confirm"]').addEventListener('click', () => { pending = null; busy = true; doAttack(unit, t.unit, moved); busy = false; });
    el('action-bar').querySelector('[data-act="back"]').addEventListener('click', () => actionMenuFor(unit, dest));
  }));
}

function onTileClick(tile) {
  if (mode !== 'battle' || busy || anim) return;
  const active = activeUnit(state);
  if (!active || active.side !== 'player' || active.isEnvoy) return;
  if (pending) return; // action menu is open
  if (selected !== active) selectUnit(active);
  const stop = reach?.stops.get(key(tile.x, tile.y));
  const clicked = unitAt(state.units, tile.x, tile.y);
  if (clicked && clicked !== active) { refreshPanels(clicked); return; }
  if (!stop) return;
  const from = { x: active.x, y: active.y };
  const path = pathTo(reach, active, tile.x, tile.y);
  pending = { from, moved: stop.cost };
  animateMove(active, path, () => {
    active.movedThisRound = stop.cost;
    active.x = tile.x; active.y = tile.y;
    actionMenuFor(active, tile);
    refreshPanels(active);
  });
}

function onHover(tile) {
  if (mode !== 'battle' || !state) return;
  cursor = tile;
  const u = unitAt(state.units, tile.x, tile.y);
  if (!pending) refreshPanels(u || undefined);
  if (selected && reach && !pending) {
    hoverPath = reach.stops.has(key(tile.x, tile.y)) ? pathTo(reach, selected, tile.x, tile.y) : null;
  }
  const t = state.map.grid[tile.y]?.[tile.x];
  if (t) {
    const ter = terrainAt(state.map, tile.x, tile.y);
    el('tile-info').textContent = `${ter.name} — move cost ${ter.cost > 90 ? 'impassable' : ter.cost}, +${ter.def} def, +${ter.avo} avoid${ter.elev ? `, elevation ${ter.elev}` : ''}`;
  }
}

function endBattle(result) {
  mode = 'over';
  finishBattle(state, result.victory);
  saveCampaign(campaign);
  result.victory ? sfx.victory() : sfx.defeat();
  const fallen = state.units.filter(u => u.side === 'player' && u.hp <= 0).map(u => u.name);
  el('end-title').textContent = result.victory ? 'Victory!' : 'Defeat';
  el('end-reason').textContent = result.reason;
  el('end-stats').innerHTML =
    `Rounds: ${state.round} · Foes defeated: ${state.stats.kills} · Company losses: ${state.stats.losses}` +
    (fallen.length ? `<br>Fallen: ${fallen.join(', ')}${campaign.permadeath ? ' (permadeath: they do not return)' : ' (they recover after the battle)'}` : '<br>No one fell. The banner stands unbloodied.') +
    `<br>Gold earned: ${300 + state.chapterIndex * 50 + state.stats.goldEarned}`;
  el('end-overlay').classList.remove('hidden');
  renderPromotionChoices();
}

function renderPromotionChoices() {
  const wrap = el('promotion-choices');
  wrap.innerHTML = '';
  for (const unit of pendingPromotions) {
    const div = document.createElement('div');
    div.className = 'promo';
    div.innerHTML = `<b>${esc(unit.name)}</b> reached level ${unit.level} — choose a promotion:`;
    for (const p of CLASSES[unit.cls].promotes) {
      const btn = document.createElement('button');
      btn.textContent = `${PROMOTIONS[p].name} (learns ${SKILLS[PROMOTIONS[p].skill].name})`;
      btn.addEventListener('click', () => {
        applyPromotion(unit, p);
        if (unit.rosterRef) unit.rosterRef.promoted = p;
        saveCampaign(campaign);
        div.innerHTML = `<b>${esc(unit.name)}</b> is now a ${PROMOTIONS[p].name}!`;
        sfx.levelUp();
      });
      div.appendChild(btn);
    }
    wrap.appendChild(div);
  }
}

// --- main loop -------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = now - lastFrame; lastFrame = now;
  if (anim) {
    anim.t += dt / 110;
    const seg = Math.floor(anim.t);
    if (seg >= anim.path.length - 1) {
      const done = anim.onDone; anim = null; done && done();
    } else {
      const a = anim.path[seg], b = anim.path[seg + 1], f = anim.t - seg;
      anim.px = (a.x + (b.x - a.x) * f) * TILE + TILE / 2;
      anim.py = (a.y + (b.y - a.y) * f) * TILE + TILE / 2;
    }
  }
  for (const f of floaters) f.age += dt;
  floaters = floaters.filter(f => f.age < 1200);
  if (state && (mode === 'battle' || mode === 'over')) {
    drawBoard(ctx, { state, selected, reach, threat, path: hoverPath, cursor, floaters, anim, active: activeUnit(state), now });
  }
  requestAnimationFrame(frame);
}

// --- wiring ----------------------------------------------------------------
attachInput(canvas, {
  onHover, onClick: onTileClick,
  onCursorMove(dx, dy) { cursor = { x: Math.max(0, Math.min(state.map.w - 1, cursor.x + dx)), y: Math.max(0, Math.min(state.map.h - 1, cursor.y + dy)) }; onHover(cursor); },
  onConfirm() { onTileClick(cursor); },
  onCancel() { if (pending) { const a = activeUnit(state); a.x = pending.from.x; a.y = pending.from.y; pending = null; beginPlayerTurn(); } },
  onWait() { const a = activeUnit(state); if (a && a.side === 'player' && !busy && !pending) finishUnitTurn(a); },
  onCycle() { const a = activeUnit(state); if (a) { cursor = { x: a.x, y: a.y }; selectUnit(a); } },
  onHelp() { el('help-overlay').classList.toggle('hidden'); },
  onMute() { el('mute-btn').textContent = sfx.toggleMute() ? '🔇 Sound off' : '🔊 Sound on'; },
});

el('new-campaign-btn').addEventListener('click', () => {
  const diff = el('difficulty').value;
  campaign = newCampaign(diff, el('permadeath').checked);
  saveCampaign(campaign);
  showScreen('campaign');
});
el('continue-btn').addEventListener('click', () => showScreen('campaign'));
el('to-title-btn').addEventListener('click', () => showScreen('title'));
el('end-continue-btn').addEventListener('click', () => { el('end-overlay').classList.add('hidden'); showScreen('campaign'); });
el('end-retry-btn').addEventListener('click', () => { el('end-overlay').classList.add('hidden'); startChapter(state.chapterIndex); });
el('help-btn').addEventListener('click', () => el('help-overlay').classList.toggle('hidden'));
el('mute-btn').addEventListener('click', () => { el('mute-btn').textContent = sfx.toggleMute() ? '🔇 Sound off' : '🔊 Sound on'; });
el('resign-btn').addEventListener('click', () => { if (mode === 'battle') endBattle({ done: true, victory: false, reason: 'The company retreats to fight another day.' }); });
el('auto-btn').addEventListener('click', () => {
  const a = activeUnit(state);
  if (!a || a.side !== 'player' || busy) return;
  const plan = planUnitTurn(state.map, state.units, a, state);
  const r = reachableTiles(state.map, a, state.units);
  const path = pathTo(r, a, plan.stop.x, plan.stop.y);
  animateMove(a, path, () => {
    a.movedThisRound = plan.stop.cost || 0; a.x = plan.stop.x; a.y = plan.stop.y;
    if (plan.type === 'attack') doAttack(a, plan.target, plan.stop.cost || 0);
    else if (plan.type === 'heal') doHeal(a, plan.target);
    else finishUnitTurn(a);
  });
});

// --- screenshot staging ------------------------------------------------------
// ?shot=cover|range|campaign|victory renders a deterministic mid-battle
// state so the entry's screenshots are real frames of this game's own code.
function stageShot(kind) {
  let seed = 1234567;
  Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  campaign = newCampaign('normal', true);
  campaign.unlocked = 9;
  campaign.results = CHAPTERS.slice(0, 6).map(() => ({ victory: true, rounds: 5, kills: 8 }));
  if (kind === 'campaign') { showScreen('campaign'); return; }
  state = startBattle(campaign, kind === 'victory' ? 0 : kind === 'range' ? 11 : 4);
  canvas.width = state.map.w * TILE; canvas.height = state.map.h * TILE;
  log = ['The company advances on the keep.'];
  showScreen('battle');
  if (kind === 'victory') {
    for (const u of state.units.filter(u => u.side === 'enemy')) u.hp = 0;
    state.stats.kills = 7;
    state.round = 6;
    state.units.filter(u => u.side === 'player').forEach((u, i) => { u.x = 3 + (i % 5); u.y = 1 + i; u.hp = u.maxHp - (i % 3) * 5; });
    log = ['Alden strikes the final blow.', 'The mill road is ours again.'];
    endBattle({ done: true, victory: true, reason: 'Every foe is routed.' });
    refreshPanels(activeUnit(state));
    return;
  }
  // Mid-battle: everyone advanced, some wounds taken, a cavalier selected
  // with its blue move overlay, red range and a forecast on screen.
  const players = state.units.filter(u => u.side === 'player');
  const foes = state.units.filter(u => u.side === 'enemy');
  players.forEach((u, i) => { u.x = Math.min(state.map.w - 3, 4 + (i % 4)); u.y = Math.min(state.map.h - 1, 1 + i); u.hp = u.maxHp - (i % 3) * 4; });
  foes.forEach((u, i) => { u.x = Math.max(6, state.map.w - 3 - (i % 3)); u.y = Math.min(state.map.h - 1, i); u.hp = u.maxHp - (i % 4) * 3; });
  const cav = kind === 'range'
    ? (players.find(u => u.cls === 'archer') || players[0])
    : (players.find(u => u.cls === 'cavalier') || players[0]);
  if (kind === 'range') cav.weapon = 'longbow';
  cav.x = Math.floor(state.map.w / 2) - 1; cav.y = Math.floor(state.map.h / 2);
  const foe = kind === 'range' ? foes[0] : (foes.find(u => u.cls === 'spearman') || foes[0]);
  foe.x = cav.x + 3; foe.y = cav.y;
  state.order = state.units.filter(u => u.hp > 0).sort((a, b) => b.stats.spd - a.stats.spd).map(u => u.id);
  state.turnIndex = state.order.indexOf(cav.id);
  selectUnit(cav);
  cursor = { x: foe.x, y: foe.y };
  hoverPath = pathTo(reach, cav, cav.x + 2, cav.y);
  const ghost = { ...cav, x: cav.x + 2, y: cav.y };
  const aF = forecast(state.map, state.units, ghost, foe, { movedTiles: 6, started: true });
  const dF = canCounter(state.map, state.units, ghost, foe) ? forecast(state.map, state.units, foe, ghost, { defending: true }) : null;
  el('unit-panel').innerHTML = forecastHtml(cav, foe, aF, dF) + unitCardHtml(state, cav);
  el('action-bar').innerHTML = '<button>⚔ Attack</button><button>Wait</button><span class="hint">Blue: movement · Red: weapon range · Gold ring: active unit</span>';
  say(kind === 'range' ? `${cav.name} takes aim at ${foe.name} — bows deal triple damage to fliers.` : `${cav.name} charges toward ${foe.name}.`);
  renderTopBar(state); renderTurnOrder(state, cav);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else showScreen('title');
requestAnimationFrame(frame);
