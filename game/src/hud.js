// HUD, catch card, and the log & shop panel — what the day was worth,
// readable at a glance even shrunk into a contact sheet.

import { VIEW, SPOTS, BAITS, SPECIES, UPGRADES, HELP_LINES } from './config.js';
import { drawFish } from './fish.js';
import { clamp } from './rng.js';

const W = VIEW.w;

function panel(ctx, x, y, w, h, r = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(18,38,52,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 17, colour = '#ffffff', align = 'left', weight = 600) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, game) {
  // Title plate.
  panel(ctx, 18, 16, 330, 74);
  text(ctx, 'TIDEBELL PIER', 38, 50, 30, '#ffd76a', 'left', 900);
  text(ctx, `Day ${game.day} · ${game.phase.name} · ${game.spot.name}`, 38, 76, 16, '#cfe8ef');

  // Coins, creel, caught — the counted catch, always on screen.
  panel(ctx, W - 452, 16, 434, 74);
  text(ctx, `◉ ${game.coins}c`, W - 424, 52, 27, '#ffd76a', 'left', 900);
  text(ctx, `Creel ${game.creel.length}`, W - 300, 52, 24, '#ffffff', 'left', 800);
  text(ctx, `Caught ${game.caughtTotal}`, W - 176, 52, 24, '#ffffff', 'left', 800);
  const creelValue = game.creel.reduce((a, f) => a + game.sellValue(f), 0);
  text(ctx, `creel worth ${creelValue}c · earned ${game.earnedTotal}c · log ${Object.keys(game.log).length}/${SPECIES.length}`,
    W - 424, 78, 15, '#cfe8ef');

  // Spot and bait selectors.
  SPOTS.forEach((s, i) => {
    const x = 18 + i * 176;
    const active = i === game.spotIndex;
    ctx.beginPath();
    ctx.roundRect(x, 102, 166, 40, 12);
    ctx.fillStyle = active ? 'rgba(242,193,78,0.92)' : 'rgba(18,38,52,0.66)';
    ctx.fill();
    text(ctx, `${s.key} ${s.name}`, x + 83, 128, 15.5, active ? '#26313c' : '#eaf6fa', 'center', 800);
  });
  BAITS.forEach((b, i) => {
    const x = W - 452 + i * 148;
    const active = i === game.baitIndex;
    ctx.beginPath();
    ctx.roundRect(x, 102, 140, 40, 12);
    ctx.fillStyle = active ? 'rgba(127,200,188,0.94)' : 'rgba(18,38,52,0.66)';
    ctx.fill();
    text(ctx, `${b.key} ${b.name}${b.cost ? ` ${b.cost}c` : ''}`, x + 70, 128, 14.5,
      active ? '#14303a' : '#eaf6fa', 'center', 800);
  });

  drawMeters(ctx, game);
  drawMessage(ctx, game);
  if (game.catchCardT > 0 && game.lastCatch && !game.panel) drawCatchCard(ctx, game);
  if (game.panel === 'log') drawLogShop(ctx, game);
}

function drawMeters(ctx, game) {
  if (game.mode === 'charging') {
    panel(ctx, 430, 596, 420, 64);
    text(ctx, 'CAST POWER', 640, 622, 15, '#cfe8ef', 'center', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.roundRect(456, 632, 368, 16, 8); ctx.fill();
    const grad = ctx.createLinearGradient(456, 0, 824, 0);
    grad.addColorStop(0, '#7fc8bc');
    grad.addColorStop(0.7, '#ffd76a');
    grad.addColorStop(1, '#e4572e');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(456, 632, 368 * game.power, 16, 8); ctx.fill();
    text(ctx, game.power > 0.78 ? 'deep water — rare fish!' : 'release to throw', 640, 618 - 26, 14, '#ffffff', 'center');
  }
  if (game.mode === 'fight' && game.fish) {
    panel(ctx, 356, 552, 568, 100);
    text(ctx, 'LINE TENSION', 386, 580, 15, '#cfe8ef', 'left', 800);
    text(ctx, game.surge ? 'IT SURGES — EASE OFF!' : 'hold to reel · A/D lean with the run',
      894, 580, 15, game.surge ? '#ff9a7a' : '#ffffff', 'right', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(386, 590, 508, 20, 10); ctx.fill();
    ctx.fillStyle = 'rgba(228,87,46,0.55)';
    ctx.beginPath(); ctx.roundRect(386 + 508 * 0.8, 590, 508 * 0.2, 20, 10); ctx.fill();
    const t = clamp(game.tension, 0, 1);
    ctx.fillStyle = t > 0.8 ? '#ff5a3c' : t > 0.55 ? '#ffb84d' : '#7fc8bc';
    ctx.beginPath(); ctx.roundRect(386, 590, 508 * t, 20, 10); ctx.fill();
    text(ctx, 'DISTANCE', 386, 638, 13, '#cfe8ef', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(478, 626, 416, 12, 6); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.roundRect(478, 626, 416 * clamp(1 - game.distance / 40, 0, 1), 12, 6); ctx.fill();
    text(ctx, `${game.distance.toFixed(0)} m`, 894, 638, 14, '#ffffff', 'right', 800);
  }
  if (game.mode === 'waiting' || game.mode === 'bite') {
    panel(ctx, 492, 628, 296, 46);
    text(ctx, game.mode === 'bite' ? 'STRIKE!  SPACE' : 'watch the bobber…',
      640, 658, 19, game.mode === 'bite' ? '#ff9a7a' : '#eaf6fa', 'center', 900);
  }
}

function drawMessage(ctx, game) {
  if (game.panel) return;
  panel(ctx, 250, 664, 780, 44, 22);
  text(ctx, game.message, 640, 692, 18, '#ffffff', 'center', 700);
}

export function drawCatchCard(ctx, game) {
  const f = game.lastCatch;
  const x = 838;
  const y = 346;
  panel(ctx, x, y, 404, 196, 18);
  text(ctx, 'CAUGHT!', x + 26, y + 42, 17, '#7fc8bc', 'left', 900);
  text(ctx, '★'.repeat(f.sp.rarity) + '☆'.repeat(5 - f.sp.rarity),
    x + 378, y + 42, 20, '#ffd76a', 'right', 900);
  drawFish(ctx, f.sp, x + 108, y + 104, 0.95, 1, game.time * 7);
  text(ctx, f.sp.name, x + 216, y + 88, 27, '#ffffff', 'left', 900);
  text(ctx, `${f.kg.toFixed(2)} kg · ${f.cm} cm`, x + 216, y + 118, 19, '#cfe8ef');
  text(ctx, `worth ${game.sellValue(f)}c`, x + 216, y + 146, 19, '#ffd76a', 'left', 800);
  text(ctx, f.sp.note, x + 26, y + 178, 15.5, '#cfe8ef');
}

export function drawLogShop(ctx, game) {
  ctx.fillStyle = 'rgba(10,24,36,0.45)';
  ctx.fillRect(0, 0, W, VIEW.h);
  panel(ctx, 128, 84, 1024, 552, 22);
  text(ctx, 'Catch Log & Tackle Shop', 168, 140, 34, '#ffd76a', 'left', 900);
  text(ctx, `◉ ${game.coins}c · creel ${game.creel.length} fish worth ${game.creel.reduce((a, f) => a + game.sellValue(f), 0)}c · caught ${game.caughtTotal} · earned ${game.earnedTotal}c`,
    168, 172, 18, '#cfe8ef');
  text(ctx, 'L / Esc close', 1112, 140, 16, '#cfe8ef', 'right');

  // Species grid: caught in colour with best weight, the rest as shadows.
  SPECIES.forEach((sp, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 168 + col * 216;
    const y = 196 + row * 104;
    const entry = game.log[sp.id];
    ctx.beginPath();
    ctx.roundRect(x, y, 202, 92, 14);
    ctx.fillStyle = entry ? 'rgba(127,200,188,0.16)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
    if (entry) {
      drawFish(ctx, sp, x + 58, y + 40, 0.52, 1, game.time * 5 + i);
      text(ctx, sp.name, x + 104, y + 36, 15.5, '#ffffff', 'left', 800);
      text(ctx, `×${entry.count} · best ${entry.bestKg.toFixed(2)} kg`, x + 104, y + 58, 13.5, '#cfe8ef');
      text(ctx, '★'.repeat(sp.rarity), x + 104, y + 78, 13, '#ffd76a');
    } else {
      drawFish(ctx, sp, x + 58, y + 40, 0.52, 1, game.time * 5 + i, { silhouette: 'rgba(160,190,205,0.4)' });
      text(ctx, '???', x + 104, y + 36, 16, '#9fb8c4', 'left', 800);
      text(ctx, `${SPOTS.find((s) => s.id === sp.spot).name}`, x + 104, y + 58, 13, '#9fb8c4');
      text(ctx, `${BAITS.find((b) => b.id === sp.bait).name} · ${sp.hour}`, x + 104, y + 78, 13, '#9fb8c4');
    }
  });

  // Shop column.
  const sx = 836;
  text(ctx, 'TACKLE', sx, 222, 17, '#7fc8bc', 'left', 900);
  UPGRADES.forEach((up, i) => {
    const y = 238 + i * 72;
    const level = game.gear[up.id];
    const maxed = level >= up.max;
    ctx.beginPath();
    ctx.roundRect(sx, y, 276, 62, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    text(ctx, `${up.name} ${'●'.repeat(level)}${'○'.repeat(up.max - level)}`, sx + 16, y + 26, 16.5, '#ffffff', 'left', 800);
    text(ctx, up.blurb, sx + 16, y + 48, 13, '#cfe8ef');
    text(ctx, maxed ? 'MAX' : `${i + 5} · ${up.prices[level]}c`, sx + 260, y + 26, 16,
      maxed ? '#7fc8bc' : '#ffd76a', 'right', 900);
  });
  ctx.beginPath();
  ctx.roundRect(sx, 532, 276, 56, 14);
  ctx.fillStyle = game.creel.length ? 'rgba(242,193,78,0.95)' : 'rgba(255,255,255,0.12)';
  ctx.fill();
  text(ctx, `S — Sell creel (${game.creel.reduce((a, f) => a + game.sellValue(f), 0)}c)`,
    sx + 138, 568, 19, game.creel.length ? '#26313c' : '#9fb8c4', 'center', 900);
  text(ctx, 'Keys 5–8 buy tackle · S sells · fish sell dearer with a better creel',
    168, 612, 15, '#cfe8ef');
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(10,26,40,0.34)';
  ctx.fillRect(0, 0, W, VIEW.h);
  panel(ctx, 330, 128, 620, 392, 26);
  text(ctx, 'TIDEBELL PIER', 640, 216, 62, '#ffd76a', 'center', 900);
  text(ctx, 'a small fishing game about reading the water', 640, 254, 20, '#cfe8ef', 'center');
  HELP_LINES.forEach((line, i) => {
    text(ctx, line, 640, 312 + i * 34, 17.5, '#ffffff', 'center', 600);
  });
  const pulse = 0.75 + 0.25 * Math.sin(game.time * 4);
  ctx.globalAlpha = pulse;
  text(ctx, 'press SPACE or click to cast your first line', 640, 478, 21, '#7fc8bc', 'center', 900);
  ctx.globalAlpha = 1;
}
