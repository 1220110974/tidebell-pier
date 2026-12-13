// Keyboard and mouse: hold to charge and to reel, tap to strike,
// lean with A/D, switch spots and bait, open the log, buy tackle.

import { UPGRADES } from './config.js';
import { setMuted, isMuted } from './audio.js';

export function makeInput(game, canvas) {
  const input = { hold: false, lean: 0, started: false };
  const keys = new Set();

  function press() {
    if (!input.started) { input.started = true; return; }
    if (game.panel) return;
    game.pressAction();
    input.hold = true;
  }
  function release() {
    if (game.mode === 'charging') game.releaseCast();
    input.hold = false;
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
    if (k === '1' || k === '2' || k === '3') game.setSpot(Number(k) - 1);
    if (k === 'q') game.setBait(0);
    if (k === 'w' && !keys.has('a') && !keys.has('d')) game.setBait(1);
    if (k === 'e') game.setBait(2);
    if (k === 'l' || k === 'tab') {
      e.preventDefault();
      game.panel = game.panel ? null : 'log';
      input.started = true;
    }
    if (k === 'escape') game.panel = null;
    if (k === 's' && game.panel) game.sellCreel();
    if (game.panel && ['5', '6', '7', '8'].includes(k)) {
      game.buyUpgrade(UPGRADES[Number(k) - 5].id);
    }
    if (k === 'm') {
      setMuted(!isMuted());
      game.say(isMuted() ? 'Sound off. The gulls approve.' : 'Sound on.');
    }
    if (k === 'r') game.newDay();
    updateLean();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keys.delete(k);
    if (k === ' ' || k === 'enter') release();
    updateLean();
  });

  function updateLean() {
    input.lean = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
      - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  }

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    game.aimX = toGame(e).x;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    game.aimX = p.x;
    // Clicking the spot / bait pills switches instead of casting.
    if (p.y > 100 && p.y < 146 && p.x < 560) {
      game.setSpot(Math.min(2, Math.floor((p.x - 18) / 176)));
      input.started = true;
      return;
    }
    if (p.y > 100 && p.y < 146 && p.x > 820) {
      game.setBait(Math.min(2, Math.floor((p.x - 828) / 148)));
      input.started = true;
      return;
    }
    if (game.panel) {
      // Sell button and tackle rows in the log panel.
      if (p.x > 836 && p.x < 1112 && p.y > 532 && p.y < 588) game.sellCreel();
      UPGRADES.forEach((up, i) => {
        const y = 238 + i * 72;
        if (p.x > 836 && p.x < 1112 && p.y > y && p.y < y + 62) game.buyUpgrade(up.id);
      });
      return;
    }
    press();
  });
  window.addEventListener('pointerup', release);
  return input;
}
