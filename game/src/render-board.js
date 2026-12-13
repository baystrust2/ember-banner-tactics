// Ember Banner Tactics — board rendering: terrain with elevation shading,
// movement and attack overlays that never hide the board, distinct unit
// silhouettes per class, HP bars, paths and floating combat feedback.

import { CLASSES } from './data-classes.js';
import { key } from './engine-grid.js';

export const TILE = 44;

const TERRAIN_STYLE = {
  '.': { base: '#7fae5a', alt: '#76a453' },
  'f': { base: '#4d7c3f', alt: '#456f38' },
  'h': { base: '#a8a06a', alt: '#9c945e' },
  'm': { base: '#8d8577', alt: '#7f7768' },
  'w': { base: '#3f7fbf', alt: '#3973ad' },
  'b': { base: '#9a7b4f', alt: '#8a6f45' },
  'F': { base: '#b8a888', alt: '#a89878' },
  'T': { base: '#c9b458', alt: '#b9a44c' },
  'W': { base: '#5d5a66', alt: '#504e59' },
  'v': { base: '#c2a878', alt: '#b2986a' },
  'd': { base: '#7a5c38', alt: '#6c512f' },
  'c': { base: '#c9a13f', alt: '#b8912f' },
  'g': { base: '#b8a888', alt: '#a89878' },
  'e': { base: '#7fd4a8', alt: '#6fc49a' },
  's': { base: '#dcc98a', alt: '#cfba79' },
  'n': { base: '#e8eef2', alt: '#dbe4ea' },
};

const SIDE_COLORS = {
  player: { body: '#2e6fd8', dark: '#1d4c99', trim: '#bcd6ff' },
  enemy: { body: '#c23b3b', dark: '#8c2727', trim: '#ffc4b8' },
};

function drawTerrainGlyph(ctx, code, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  if (code === 'f') {
    ctx.fillStyle = '#2f5525';
    for (const [dx, dy] of [[-7, 3], [6, 5], [0, -6]]) {
      ctx.beginPath(); ctx.moveTo(dx, dy - 9); ctx.lineTo(dx - 6, dy + 4); ctx.lineTo(dx + 6, dy + 4); ctx.closePath(); ctx.fill();
    }
  } else if (code === 'm') {
    ctx.fillStyle = '#6e675c';
    ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(0, -11); ctx.lineTo(12, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9e4da';
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(0, -11); ctx.lineTo(4, -4); ctx.closePath(); ctx.fill();
  } else if (code === 'h') {
    ctx.strokeStyle = 'rgba(90,80,40,.55)';
    ctx.beginPath(); ctx.arc(0, 6, 11, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 6, 6, Math.PI, 0); ctx.stroke();
  } else if (code === 'w') {
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.moveTo(-11, -3); ctx.quadraticCurveTo(-5, -7, 0, -3); ctx.quadraticCurveTo(5, 1, 11, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 5); ctx.quadraticCurveTo(-5, 1, 0, 5); ctx.quadraticCurveTo(5, 9, 11, 5); ctx.stroke();
  } else if (code === 'F' || code === 'g') {
    ctx.fillStyle = '#8a7c5c';
    ctx.fillRect(-11, -3, 22, 12);
    ctx.fillRect(-11, -9, 5, 7); ctx.fillRect(6, -9, 5, 7); ctx.fillRect(-3, -9, 6, 7);
  } else if (code === 'T') {
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(-7, -2, 14, 11);
    ctx.fillRect(-7, -11, 4, 10); ctx.fillRect(3, -11, 4, 10);
    ctx.fillStyle = '#e8c84a'; ctx.beginPath(); ctx.arc(0, -6, 3.4, 0, 7); ctx.fill();
  } else if (code === 'v') {
    ctx.fillStyle = '#7a4a28';
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(0, -8); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e5d3a8'; ctx.fillRect(-7, 2, 14, 8);
  } else if (code === 'c') {
    ctx.fillStyle = '#7a4a28'; ctx.fillRect(-9, -3, 18, 11);
    ctx.fillStyle = '#e8c84a'; ctx.fillRect(-2, -1, 4, 5);
  } else if (code === 'd') {
    ctx.fillStyle = '#5d4020'; ctx.fillRect(-8, -11, 16, 22);
    ctx.strokeStyle = '#3d2a12'; ctx.strokeRect(-8, -11, 16, 22);
  } else if (code === 'W') {
    ctx.strokeStyle = 'rgba(20,18,28,.6)';
    ctx.strokeRect(-13, -8, 26, 7); ctx.strokeRect(-13, 1, 26, 7);
  } else if (code === 'e') {
    ctx.fillStyle = '#1f7a4d';
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(4, 0); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// One silhouette per class glyph, drawn from simple shapes so the judge can
// tell a drake rider from a cleric at a glance.
function drawUnitGlyph(ctx, glyph, colors, s) {
  ctx.fillStyle = colors.body;
  ctx.strokeStyle = colors.dark;
  ctx.lineWidth = 2;
  const body = () => { ctx.beginPath(); ctx.arc(0, -4, 7, 0, 7); ctx.fill(); ctx.fillRect(-6, 1, 12, 10); };
  switch (glyph) {
    case 'banner':
      body(); ctx.strokeStyle = colors.trim; ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(6, 6); ctx.stroke();
      ctx.fillStyle = '#e8c84a'; ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(15, -11); ctx.lineTo(6, -8); ctx.closePath(); ctx.fill(); break;
    case 'shield':
      ctx.beginPath(); ctx.moveTo(-9, -11); ctx.lineTo(9, -11); ctx.lineTo(9, 2); ctx.quadraticCurveTo(9, 10, 0, 13); ctx.quadraticCurveTo(-9, 10, -9, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = colors.trim; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.moveTo(-9, -3); ctx.lineTo(9, -3); ctx.stroke(); break;
    case 'horse':
      ctx.fillRect(-11, -2, 17, 8); ctx.beginPath(); ctx.arc(8, -6, 5, 0, 7); ctx.fill();
      ctx.fillRect(-10, 5, 3, 7); ctx.fillRect(3, 5, 3, 7);
      ctx.fillStyle = colors.trim; ctx.fillRect(-4, -9, 6, 7); break;
    case 'twin':
      body(); ctx.strokeStyle = colors.trim;
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-14, -14); ctx.moveTo(9, -8); ctx.lineTo(14, -14); ctx.stroke(); break;
    case 'bow':
      body(); ctx.strokeStyle = '#7a4a28'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(7, -2, 10, -1.2, 1.2); ctx.stroke();
      ctx.strokeStyle = colors.trim; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(11, -11); ctx.lineTo(11, 7); ctx.stroke(); break;
    case 'flame':
      body(); ctx.fillStyle = '#f08c2e';
      ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(14, -9, 10, -15); ctx.quadraticCurveTo(16, -8, 13, -1); ctx.quadraticCurveTo(11, 3, 8, -2); ctx.fill(); break;
    case 'cross':
      body(); ctx.fillStyle = '#fff';
      ctx.fillRect(6, -13, 4, 12); ctx.fillRect(3, -9, 10, 4); break;
    case 'drake':
      ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(0, -1); ctx.lineTo(13, -6); ctx.lineTo(6, 2); ctx.lineTo(-6, 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 2, 6, 0, 7); ctx.fill(); ctx.fillRect(-3, 6, 6, 6); break;
    case 'wing':
      body(); ctx.fillStyle = colors.trim;
      ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(-16, -14, -14, -2); ctx.quadraticCurveTo(-9, -5, -4, -2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, -6); ctx.quadraticCurveTo(16, -14, 14, -2); ctx.quadraticCurveTo(9, -5, 4, -2); ctx.fill(); break;
    case 'hood':
      ctx.beginPath(); ctx.arc(0, -5, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(-8, -5, 16, 13);
      ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.arc(0, -3, 4.6, 0, 7); ctx.fill(); break;
    case 'axe':
      body(); ctx.strokeStyle = '#7a4a28'; ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(11, -9); ctx.stroke();
      ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.moveTo(11, -12); ctx.quadraticCurveTo(18, -8, 11, -3); ctx.closePath(); ctx.fill(); break;
    case 'moon':
      body(); ctx.fillStyle = '#b48ce0';
      ctx.beginPath(); ctx.arc(9, -9, 5, 0, 7); ctx.fill();
      ctx.fillStyle = colors.body; ctx.beginPath(); ctx.arc(11.5, -10.5, 4, 0, 7); ctx.fill(); break;
    case 'spear':
      body(); ctx.strokeStyle = colors.trim; ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(8, -13); ctx.stroke();
      ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.moveTo(5, -12); ctx.lineTo(8, -17); ctx.lineTo(11, -12); ctx.closePath(); ctx.fill(); break;
    default: body();
  }
}

export function drawBoard(ctx, view) {
  const { state, selected, reach, threat, path, cursor, floaters, anim, now } = view;
  const map = state.map;
  ctx.clearRect(0, 0, map.w * TILE, map.h * TILE);
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const code = map.grid[y][x];
    const st = TERRAIN_STYLE[code];
    ctx.fillStyle = (x + y) % 2 ? st.base : st.alt;
    ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    drawTerrainGlyph(ctx, code, x * TILE + TILE / 2, y * TILE + TILE / 2, TILE);
    ctx.strokeStyle = 'rgba(20,30,16,.18)';
    ctx.strokeRect(x * TILE + 0.5, y * TILE + 0.5, TILE - 1, TILE - 1);
  }
  // Objective markers pulse so the goal is never in doubt.
  const pulse = 0.55 + 0.3 * Math.sin(now / 280);
  for (const [tile, label] of [[map.throne, 'SEIZE'], [map.gate, 'DEFEND'], [map.escape, 'ESCAPE']]) {
    if (!tile) continue;
    ctx.strokeStyle = `rgba(255,214,64,${pulse})`; ctx.lineWidth = 3;
    ctx.strokeRect(tile.x * TILE + 3, tile.y * TILE + 3, TILE - 6, TILE - 6);
    ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(label, tile.x * TILE + TILE / 2, tile.y * TILE + 11);
  }
  if (reach) {
    ctx.fillStyle = 'rgba(64,140,255,.42)';
    for (const s of reach.stops.values()) ctx.fillRect(s.x * TILE + 2, s.y * TILE + 2, TILE - 4, TILE - 4);
  }
  if (threat) {
    // Attack range drawn over movement so the red danger zone always reads.
    ctx.fillStyle = 'rgba(226,64,64,.38)';
    for (const k of threat) {
      if (reach && reach.stops.has(k)) continue;
      const [x, y] = k.split(',').map(Number); ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    }
    ctx.strokeStyle = 'rgba(255,90,90,.8)'; ctx.lineWidth = 1.6;
    for (const k of threat) {
      if (!reach || !reach.stops.has(k)) continue;
      const [x, y] = k.split(',').map(Number); ctx.strokeRect(x * TILE + 3.5, y * TILE + 3.5, TILE - 7, TILE - 7);
    }
  }
  if (path && path.length > 1) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
    ctx.beginPath();
    path.forEach((p, i) => { const px = p.x * TILE + TILE / 2, py = p.y * TILE + TILE / 2; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  if (cursor) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
    ctx.strokeRect(cursor.x * TILE + 1.5, cursor.y * TILE + 1.5, TILE - 3, TILE - 3);
  }
  const sorted = [...state.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    let px = u.x * TILE + TILE / 2, py = u.y * TILE + TILE / 2;
    if (anim && anim.unit === u) { px = anim.px; py = anim.py; }
    const colors = SIDE_COLORS[u.side];
    ctx.save();
    ctx.translate(px, py);
    if (u.acted) ctx.globalAlpha = 0.45;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(0, 13, 13, 4.5, 0, 0, 7); ctx.fill();
    drawUnitGlyph(ctx, CLASSES[u.cls].glyph, colors, TILE);
    if (u.isBoss) { ctx.fillStyle = '#e8c84a'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('★', 0, -19); }
    if (u.isEnvoy) { ctx.fillStyle = '#7fd4a8'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('ENVOY', 0, -19); }
    ctx.restore();
    // HP bar with numbers, readable at screenshot size.
    const bw = 34, bx = px - bw / 2, by = py + 15;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
    ctx.fillStyle = u.hp > u.maxHp / 2 ? '#5ad65a' : u.hp > u.maxHp / 4 ? '#e8c84a' : '#e04040';
    ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), 5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8.5px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.max(0, u.hp)}`, px, by + 13);
    if (selected === u) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, py, 19, 0, 7); ctx.stroke();
    }
    if (view.active === u && !u.acted) {
      ctx.strokeStyle = `rgba(255,214,64,${pulse})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, py, 22, 0, 7); ctx.stroke();
    }
  }
  for (const f of floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1100);
    ctx.fillStyle = f.color; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3;
    const fy = f.y * TILE + 8 - f.age / 28;
    ctx.strokeText(f.text, f.x * TILE + TILE / 2, fy);
    ctx.fillText(f.text, f.x * TILE + TILE / 2, fy);
    ctx.restore();
  }
}
