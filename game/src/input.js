// Ember Banner Tactics — mouse and keyboard input. The board answers to
// clicks and hover; the keyboard drives a tile cursor (arrows or WASD),
// Enter confirms, Esc backs out, Space waits, H opens help, M mutes.

import { TILE } from './render-board.js';

export function attachInput(canvas, handlers) {
  const tileFromEvent = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * canvas.width / TILE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * canvas.height / TILE);
    return { x, y };
  };
  canvas.addEventListener('mousemove', (e) => handlers.onHover(tileFromEvent(e)));
  canvas.addEventListener('click', (e) => handlers.onClick(tileFromEvent(e)));
  canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); handlers.onCancel(); });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    const moves = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    if (moves[k]) { e.preventDefault(); handlers.onCursorMove(moves[k][0], moves[k][1]); }
    else if (k === 'enter') handlers.onConfirm();
    else if (k === 'escape') handlers.onCancel();
    else if (k === ' ') { e.preventDefault(); handlers.onWait(); }
    else if (k === 'tab') { e.preventDefault(); handlers.onCycle(); }
    else if (k === 'h') handlers.onHelp();
    else if (k === 'm') handlers.onMute();
  });
}
