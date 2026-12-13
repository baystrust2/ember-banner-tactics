// Ember Banner Tactics — the panels around the board: objective banner,
// initiative turn-order bar, unit cards, combat forecasts that explain every
// modifier, the battle log, and the campaign map screen.

import { CLASSES, PROMOTIONS, WEAPONS, SKILLS } from './data-classes.js';
import { CHAPTERS } from './data-maps.js';
import { terrainAt } from './engine-grid.js';

const el = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function classNameOf(unit) {
  return unit.promoted ? PROMOTIONS[unit.promoted].name : CLASSES[unit.cls].name;
}

export function renderTopBar(state) {
  el('chapter-title').textContent = `Chapter ${state.chapterIndex + 1} — ${state.spec.name}`;
  el('objective').textContent = `Objective: ${state.objectiveText}` + (state.spec.rounds ? ` (${state.spec.rounds} rounds)` : '');
  el('round-label').textContent = `Round ${state.round}`;
  const foes = state.units.filter(u => u.side === 'enemy' && u.hp > 0).length;
  const allies = state.units.filter(u => u.side === 'player' && u.hp > 0).length;
  el('army-counts').textContent = `Company ${allies} · Enemy ${foes}`;
}

// The initiative queue: fastest first, the active unit lit gold, the fallen
// struck through. This bar is the game's turn order at a glance.
export function renderTurnOrder(state, active) {
  const bar = el('turn-order');
  bar.innerHTML = '<span class="to-label">Turn order</span>' + state.order.map(id => {
    const u = state.units.find(x => x.id === id);
    if (!u) return '';
    const cls = ['to-chip', u.side, u === active ? 'active' : '', u.hp <= 0 ? 'fallen' : u.acted ? 'done' : ''].join(' ');
    return `<span class="${cls}" title="${esc(u.name)} — ${esc(classNameOf(u))}">${esc(u.name)}<small>${u.stats.spd}</small></span>`;
  }).join('<span class="to-arrow">›</span>');
}

export function unitCardHtml(state, unit) {
  if (!unit) return '<p class="muted">Hover a tile to inspect the ground and whoever stands on it.</p>';
  const w = WEAPONS[unit.weapon];
  const t = terrainAt(state.map, unit.x, unit.y);
  const skills = unit.skills.map(s => `<li><b>${SKILLS[s].name}</b> — ${SKILLS[s].text}</li>`).join('');
  const s = unit.stats;
  return `
    <h3>${esc(unit.name)} <span class="side-${unit.side}">${unit.side === 'player' ? 'Company' : 'Enemy'}</span></h3>
    <p class="unit-class">${esc(classNameOf(unit))} · Lv ${unit.level}${unit.isBoss ? ' · ★ Commander' : ''}${unit.isEnvoy ? ' · Envoy' : ''}</p>
    <div class="hpbar"><div style="width:${Math.max(0, (unit.hp / unit.maxHp) * 100)}%"></div><span>HP ${Math.max(0, unit.hp)} / ${unit.maxHp}</span></div>
    <table class="stats">
      <tr><td>Str ${s.str}</td><td>Mag ${s.mag}</td><td>Skl ${s.skl}</td><td>Spd ${s.spd}</td></tr>
      <tr><td>Def ${s.def}</td><td>Res ${s.res}</td><td>Move ${unit.move}</td><td>XP ${unit.xp}</td></tr>
    </table>
    <p><b>${w.name}</b> — might ${w.might}, range ${w.range[0]}${w.range[1] > w.range[0] ? '–' + w.range[1] : ''}${w.heals ? `, heals ${w.heals}` : ''}</p>
    <p class="muted">On ${t.name}: +${t.def} def, +${t.avo} avoid${t.elev ? `, elevation ${t.elev}` : ''}${t.heals ? `, heals ${t.heals}/round` : ''}</p>
    <ul class="skills">${skills}</ul>
    <p class="muted">${CLASSES[unit.cls].blurb}</p>`;
}

export function forecastHtml(attacker, defender, aF, dF) {
  const side = (u, f) => f ? `
    <div class="fc-side">
      <b>${esc(u.name)}</b><small>${esc(classNameOf(u))}</small>
      <div class="fc-nums"><span>Dmg <b>${f.dmg}${f.followUp ? ' ×2' : ''}</b></span><span>Hit <b>${f.hit}%</b></span><span>Crit <b>${f.crit}%</b></span></div>
      <small class="muted">${f.notes.length ? f.notes.join(' · ') : 'No modifiers'}</small>
    </div>` : `<div class="fc-side"><b>${esc(u.name)}</b><small>cannot counter</small></div>`;
  return `<h3>Combat forecast</h3><div class="fc">${side(attacker, aF)}<span class="fc-vs">vs</span>${side(defender, dF)}</div>`;
}

export function renderLog(lines) {
  el('log').innerHTML = lines.slice(-7).map(l => `<div>${esc(l)}</div>`).join('');
}

export function renderCampaign(campaign, onPick) {
  const wrap = el('campaign-map');
  wrap.innerHTML = '';
  CHAPTERS.forEach((ch, i) => {
    const node = document.createElement('button');
    const done = campaign.results[i]?.victory;
    const locked = i >= campaign.unlocked;
    node.className = 'chapter-node' + (done ? ' done' : '') + (locked ? ' locked' : '');
    node.innerHTML = `<b>${i + 1}. ${esc(ch.name)}</b><small>${esc(ch.objective)} · ${ch.foes.reduce((a, f) => a + f[1], 0) + 1} foes</small><span>${esc(ch.story)}</span>`;
    node.disabled = locked;
    node.addEventListener('click', () => onPick(i));
    wrap.appendChild(node);
  });
  el('campaign-summary').textContent =
    `${campaign.results.filter(r => r?.victory).length} of 24 chapters won · ${campaign.roster.filter(r => r.alive).length} of ${campaign.roster.length} company members standing · ${campaign.gold} gold · ${campaign.difficulty} · permadeath ${campaign.permadeath ? 'on' : 'off'}`;
  el('roster-list').innerHTML = campaign.roster.map(r =>
    `<div class="roster-row ${r.alive ? '' : 'dead'}"><b>${esc(r.name)}</b> ${esc(r.promoted ? PROMOTIONS[r.promoted].name : CLASSES[r.cls].name)} Lv ${r.level}${r.alive ? '' : ' — fallen'}</div>`).join('');
}
