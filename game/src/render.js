// The pier at first light: sky, hills, lighthouse, planks, an angler
// with a bending rod, layered water and the fish moving under it.

import { VIEW, HELP_LINES } from './config.js';
import { ROD_BASE, PIER_EDGE } from './state.js';
import { drawFish } from './fish.js';
import { clamp, lerp } from './rng.js';

const W = VIEW.w;
const H = VIEW.h;
const WY = VIEW.waterY;

export function rodTip(game) {
  const bend = game.mode === 'fight' ? game.tension * 46
    : game.mode === 'charging' ? -game.power * 34
    : game.mode === 'bite' ? 26 : 8;
  return {
    x: ROD_BASE.x + 118 + game.lean * 26 - bend * 0.45,
    y: ROD_BASE.y - 128 + bend,
    bend,
  };
}

function sky(ctx, game) {
  const [top, mid, low] = game.spot.sky;
  const g = ctx.createLinearGradient(0, 0, 0, WY);
  g.addColorStop(0, top);
  g.addColorStop(0.62, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WY + 2);

  // Sun or moon riding the clock.
  const c = game.clock;
  const sx = 180 + c * 920;
  const sy = WY - 40 - Math.sin(c * Math.PI) * 185;
  const night = game.phase.id === 'night';
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
  glow.addColorStop(0, night ? 'rgba(230,238,255,0.75)' : 'rgba(255,236,180,0.9)');
  glow.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.fillStyle = night ? '#eef2ff' : '#fff3c4';
  ctx.beginPath();
  ctx.arc(sx, sy, night ? 24 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (night) {
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.arc(sx + 11, sy - 6, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const px = (i * 173) % W;
      const py = (i * 97) % (WY - 70);
      const tw = 0.5 + 0.5 * Math.sin(game.time * 2 + i);
      ctx.globalAlpha = 0.35 + tw * 0.55;
      ctx.fillRect(px, py, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + game.time * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 44 + (i % 3) * 42;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34 * s, cy + 6, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38 * s, cy + 5, 42 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills and the lighthouse on the point.
  ctx.fillStyle = 'rgba(70,96,110,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, WY);
  ctx.quadraticCurveTo(240, WY - 96, 520, WY - 34);
  ctx.quadraticCurveTo(760, WY - 118, 1010, WY - 48);
  ctx.quadraticCurveTo(1160, WY - 84, W, WY - 30);
  ctx.lineTo(W, WY);
  ctx.closePath();
  ctx.fill();
  const lx = 1128;
  const ly = WY - 58;
  ctx.fillStyle = '#f4efe4';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly + 58);
  ctx.lineTo(lx - 9, ly - 52);
  ctx.lineTo(lx + 9, ly - 52);
  ctx.lineTo(lx + 13, ly + 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(lx - 11.5, ly - 30, 23, 15);
  ctx.fillRect(lx - 12.5, ly + 4, 25, 15);
  ctx.fillStyle = '#33414e';
  ctx.fillRect(lx - 11, ly - 66, 22, 15);
  ctx.beginPath();
  ctx.moveTo(lx - 14, ly - 66);
  ctx.lineTo(lx, ly - 82);
  ctx.lineTo(lx + 14, ly - 66);
  ctx.closePath();
  ctx.fill();
  const beamA = 0.10 + 0.08 * Math.sin(game.time * 0.7);
  const beam = ctx.createLinearGradient(lx, ly - 58, lx - 330, ly - 16);
  beam.addColorStop(0, `rgba(255,244,190,${beamA + 0.12})`);
  beam.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx - 6, ly - 62);
  ctx.lineTo(lx - 340, ly - 44);
  ctx.lineTo(lx - 340, ly + 26);
  ctx.lineTo(lx - 6, ly - 52);
  ctx.closePath();
  ctx.fill();

  // Gulls.
  ctx.strokeStyle = 'rgba(40,60,76,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const gx = ((i * 310 + game.time * 22) % (W + 160)) - 80;
    const gy = 78 + (i % 3) * 36 + Math.sin(game.time * 1.6 + i * 2) * 7;
    const flap = Math.sin(game.time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function water(ctx, game) {
  const [top, deep] = game.spot.water;
  const g = ctx.createLinearGradient(0, WY, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.45, deep);
  g.addColorStop(1, '#0a2436');
  ctx.fillStyle = g;
  ctx.fillRect(0, WY, W, H - WY);

  // Light rays slanting down.
  ctx.save();
  ctx.globalAlpha = game.phase.id === 'night' ? 0.05 : 0.13;
  ctx.fillStyle = '#fff6d8';
  for (let i = 0; i < 6; i++) {
    const rx = 380 + i * 155 + Math.sin(game.time * 0.4 + i) * 22;
    ctx.beginPath();
    ctx.moveTo(rx, WY);
    ctx.lineTo(rx + 46, WY);
    ctx.lineTo(rx - 60, H);
    ctx.lineTo(rx - 130, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sandy bed, rocks and weed along the bottom.
  ctx.fillStyle = 'rgba(214,192,140,0.5)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.quadraticCurveTo(360, H - 52, 720, H - 30);
  ctx.quadraticCurveTo(1020, H - 58, W, H - 34);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const rx = 350 + ((i * 137) % 900);
    const ry = H - 26 - ((i * 53) % 30);
    ctx.fillStyle = i % 3 ? 'rgba(90,104,104,0.75)' : 'rgba(64,84,84,0.8)';
    ctx.beginPath();
    ctx.ellipse(rx, ry, 20 + (i % 4) * 8, 10 + (i % 3) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(52,140,96,0.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const wx = 360 + ((i * 83) % 890);
    const tall = 44 + ((i * 37) % 70);
    const sway = Math.sin(game.time * 1.3 + i * 1.4) * 9;
    ctx.beginPath();
    ctx.moveTo(wx, H - 18);
    ctx.quadraticCurveTo(wx + sway * 0.4, H - 18 - tall * 0.6, wx + sway, H - 18 - tall);
    ctx.stroke();
  }

  // Surface sparkle and wave lines.
  for (let row = 0; row < 5; row++) {
    const y = WY + 8 + row * 26;
    ctx.strokeStyle = `rgba(235,252,255,${0.34 - row * 0.055})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 300; x <= W; x += 18) {
      const yy = y + Math.sin(x * 0.028 + game.time * (1.6 + row * 0.25) + row * 2) * 3;
      if (x === 300) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const px = 320 + ((i * 191 + Math.floor(game.time * 30)) % 940);
    const py = WY + 4 + ((i * 61) % 90);
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(game.time * 2.4 + i * 2.2));
    ctx.fillRect(px, py, 9, 2);
  }
  ctx.globalAlpha = 1;
}

function pierAndAngler(ctx, game) {
  const deckY = 292;
  // Posts going into the water.
  ctx.fillStyle = '#5d4630';
  for (const px of [36, 128, 220, 282]) {
    ctx.fillRect(px, deckY, 17, H - deckY);
    ctx.fillStyle = 'rgba(30,50,50,0.35)';
    ctx.fillRect(px, WY + 30, 17, H - WY - 30);
    ctx.fillStyle = '#5d4630';
  }
  // Planks.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#8a6a48' : '#96754f';
    ctx.fillRect(0, deckY - 14 + i * 2, PIER_EDGE + 14, 3);
  }
  ctx.fillStyle = '#7d5f3e';
  ctx.fillRect(0, deckY - 16, PIER_EDGE + 16, 18);
  ctx.strokeStyle = 'rgba(60,42,26,0.65)';
  ctx.lineWidth = 2;
  for (let x = 24; x < PIER_EDGE; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, deckY - 16);
    ctx.lineTo(x, deckY + 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4c3823';
  ctx.fillRect(PIER_EDGE + 8, deckY - 16, 8, 60);

  // Bucket with the day's catch, lantern, tackle box.
  const bx = 96;
  const by = deckY - 16;
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(bx - 24, by - 34);
  ctx.lineTo(bx + 24, by - 34);
  ctx.lineTo(bx + 18, by);
  ctx.lineTo(bx - 18, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e939e';
  ctx.fillRect(bx - 26, by - 40, 52, 8);
  if (game.creel.length) {
    const f = game.creel[game.creel.length - 1];
    drawFish(ctx, f.sp, bx + 2, by - 44, 0.42, 1, game.time * 6);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(10,30,40,0.8)';
  ctx.shadowBlur = 5;
  ctx.fillText(`${game.creel.length} in creel`, bx, by + 34);
  ctx.shadowBlur = 0;

  const lx = 146;
  ctx.strokeStyle = '#33414e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, by);
  ctx.lineTo(lx, by - 62);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(lx, by - 72, 2, lx, by - 72, 54);
  lampGlow.addColorStop(0, 'rgba(255,214,120,0.85)');
  lampGlow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lx - 56, by - 128, 112, 112);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(lx, by - 72, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33414e';
  ctx.strokeRect(lx - 11, by - 86, 22, 28);

  ctx.fillStyle = '#a8432f';
  ctx.fillRect(24, by - 26, 44, 26);
  ctx.fillStyle = '#7e2f20';
  ctx.fillRect(24, by - 32, 44, 8);
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(41, by - 20, 10, 7);

  // The angler: a small fox in a sou'wester, leaning with the rod.
  const ax = ROD_BASE.x - 26;
  const ay = deckY - 16;
  const leanPx = game.lean * 10 + (game.mode === 'fight' ? game.tension * 7 : 0);
  ctx.save();
  ctx.translate(ax + leanPx, ay);
  // Tail.
  ctx.fillStyle = '#d97b36';
  ctx.beginPath();
  ctx.moveTo(-12, -34);
  ctx.quadraticCurveTo(-52, -26 + Math.sin(game.time * 2.2) * 5, -58, -58);
  ctx.quadraticCurveTo(-34, -62, -14, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e3c8';
  ctx.beginPath();
  ctx.ellipse(-54, -56, 11, 9, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // Boots and coat.
  ctx.fillStyle = '#33414e';
  ctx.fillRect(-13, -16, 11, 16);
  ctx.fillRect(4, -16, 11, 16);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-17, -14);
  ctx.quadraticCurveTo(-20, -62, -8, -78);
  ctx.lineTo(16, -78);
  ctx.quadraticCurveTo(24, -50, 19, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a52e';
  ctx.fillRect(-18, -34, 38, 6);
  // Head, ears, hat.
  ctx.fillStyle = '#e08a44';
  ctx.beginPath();
  ctx.arc(6, -96, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -110);
  ctx.lineTo(-14, -136);
  ctx.lineTo(2, -118);
  ctx.closePath();
  ctx.moveTo(16, -114);
  ctx.lineTo(24, -138);
  ctx.lineTo(30, -112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e3c8';
  ctx.beginPath();
  ctx.ellipse(16, -88, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26313c';
  ctx.beginPath();
  ctx.arc(27, -91, 3.4, 0, Math.PI * 2);
  ctx.arc(12, -100, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(4, -114, 30, 8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, -116, 17, Math.PI, 0);
  ctx.fill();
  // Arms to the rod handle.
  ctx.strokeStyle = '#e0aa34';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -66);
  ctx.lineTo(ROD_BASE.x - ax - leanPx + 4, ROD_BASE.y - ay + 8);
  ctx.stroke();
  ctx.strokeStyle = '#c98f24';
  ctx.beginPath();
  ctx.moveTo(8, -56);
  ctx.lineTo(ROD_BASE.x - ax - leanPx - 12, ROD_BASE.y - ay + 18);
  ctx.stroke();
  ctx.restore();

  // Rod, bent by the fight or the charge.
  const tip = rodTip(game);
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x - 34, ROD_BASE.y + 26);
  ctx.quadraticCurveTo(ROD_BASE.x + 52, ROD_BASE.y - 74 + tip.bend * 0.3, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#a8763e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x + 18, ROD_BASE.y - 30 + tip.bend * 0.18);
  ctx.quadraticCurveTo(ROD_BASE.x + 72, ROD_BASE.y - 92 + tip.bend * 0.45, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#33414e';
  ctx.beginPath();
  ctx.arc(ROD_BASE.x + 2, ROD_BASE.y + 14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9d6dd';
  ctx.beginPath();
  ctx.arc(ROD_BASE.x + 2, ROD_BASE.y + 14, 6, 0, Math.PI * 2);
  ctx.fill();
  return tip;
}

function lineAndBobber(ctx, game, tip) {
  const b = game.bobber;
  ctx.save();
  if (game.mode === 'fight' && game.fish) {
    const f = game.fish;
    const mouthX = f.x + f.dir * 40 * f.scale;
    ctx.strokeStyle = game.tension > 0.82 ? 'rgba(255,120,90,0.95)' : 'rgba(240,250,255,0.92)';
    ctx.lineWidth = game.tension > 0.82 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = (1 - game.tension) * 60;
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, Math.min(tip.y, f.y) + sag, mouthX, f.y - 4);
    ctx.stroke();
  } else if (game.mode !== 'idle' && game.mode !== 'landed') {
    ctx.strokeStyle = 'rgba(240,250,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = game.mode === 'flying' ? 26 : 74;
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag * 0.4, b.x, b.y - 8);
    ctx.stroke();
    // Bobber: red over white, diving on the bite.
    const dip = game.mode === 'waiting' || game.mode === 'bite' ? b.dip : 0;
    const by = (game.mode === 'waiting' || game.mode === 'bite' ? WY + 4 : b.y) + dip * 0.55;
    ctx.strokeStyle = '#33414e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(b.x, by - 20);
    ctx.lineTo(b.x, by + 8);
    ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(b.x, by - 4, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x, by - 4, 9, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,76,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(b.x, by - 4, 9, 0, Math.PI * 2);
    ctx.stroke();
    if (game.mode === 'waiting' || game.mode === 'bite') {
      // The baited hook hanging below, glowing if the midge is on.
      ctx.strokeStyle = 'rgba(230,245,255,0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(b.x, by + 4);
      ctx.lineTo(b.x + Math.sin(game.time * 1.8) * 7, WY + 66);
      ctx.stroke();
      if (game.bait.id === 'glow') {
        const gl = ctx.createRadialGradient(b.x, WY + 70, 1, b.x, WY + 70, 34);
        gl.addColorStop(0, 'rgba(190,255,190,0.9)');
        gl.addColorStop(1, 'rgba(190,255,190,0)');
        ctx.fillStyle = gl;
        ctx.fillRect(b.x - 36, WY + 34, 72, 72);
      }
      ctx.fillStyle = game.bait.id === 'shrimp' ? '#f2a0b5' : '#d9b380';
      ctx.beginPath();
      ctx.ellipse(b.x + Math.sin(game.time * 1.8) * 7, WY + 70, 7, 4.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (game.mode === 'bite') {
      const pop = 1 + Math.sin(game.time * 18) * 0.14;
      ctx.save();
      ctx.translate(b.x + 34, WY - 64);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 40px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore();
    }
  }
  ctx.restore();
}

function reedsAndBuoy(ctx, game) {
  if (game.spot.id === 'reeds') {
    ctx.strokeStyle = 'rgba(66,128,74,0.95)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const rx = 1050 + ((i * 47) % 220);
      const tall = 92 + ((i * 61) % 110);
      const sway = Math.sin(game.time * 1.2 + i * 1.3) * 10;
      ctx.beginPath();
      ctx.moveTo(rx, WY + 26);
      ctx.quadraticCurveTo(rx + sway * 0.4, WY + 26 - tall * 0.6, rx + sway, WY + 26 - tall);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#7a5230';
        ctx.beginPath();
        ctx.ellipse(rx + sway, WY + 18 - tall, 6, 17, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = 0; i < 7; i++) {
      const lx = 430 + i * 128 + Math.sin(game.time + i) * 5;
      ctx.fillStyle = 'rgba(74,150,88,0.92)';
      ctx.beginPath();
      ctx.ellipse(lx, WY + 12 + (i % 3) * 9, 30, 8, 0, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(lx, WY + 12 + (i % 3) * 9);
      ctx.fill();
      if (i % 3 === 1) {
        ctx.fillStyle = '#f2a0c0';
        ctx.beginPath();
        ctx.arc(lx + 12, WY + 4 + (i % 3) * 9, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (game.spot.id === 'buoy') {
    const bx = 980;
    const bob = Math.sin(game.time * 1.7) * 7;
    ctx.fillStyle = '#c94f38';
    ctx.beginPath();
    ctx.moveTo(bx - 34, WY + 16 + bob);
    ctx.lineTo(bx + 34, WY + 16 + bob);
    ctx.lineTo(bx + 20, WY - 30 + bob);
    ctx.lineTo(bx - 20, WY - 30 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(bx - 27, WY - 12 + bob, 54, 12);
    ctx.strokeStyle = '#33414e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx, WY - 30 + bob);
    ctx.lineTo(bx, WY - 74 + bob);
    ctx.stroke();
    // The bell itself, swinging.
    const swing = Math.sin(game.time * 1.7) * 0.3;
    ctx.save();
    ctx.translate(bx, WY - 74 + bob);
    ctx.rotate(swing);
    ctx.fillStyle = '#e8bc2e';
    ctx.beginPath();
    ctx.moveTo(-13, 26);
    ctx.quadraticCurveTo(-11, 2, 0, 0);
    ctx.quadraticCurveTo(11, 2, 13, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6d14';
    ctx.beginPath();
    ctx.arc(0, 29, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (game.spot.id === 'rocks') {
    ctx.fillStyle = '#3c4454';
    for (const [rx, rw, rh] of [[1080, 210, 86], [880, 130, 52], [1200, 150, 118]]) {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, WY + 30);
      ctx.quadraticCurveTo(rx - rw * 0.22, WY - rh, rx + rw * 0.08, WY - rh * 0.82);
      ctx.quadraticCurveTo(rx + rw * 0.4, WY - rh * 0.4, rx + rw / 2, WY + 30);
      ctx.closePath();
      ctx.fill();
    }
    for (const lx of [1035, 1155]) {
      const ly = WY - 96;
      const gl = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
      gl.addColorStop(0, 'rgba(255,190,110,0.85)');
      gl.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(lx - 68, ly - 68, 136, 136);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 13, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#26313c';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(lx - 13, ly - 19, 26, 38);
    }
  }
}

export function drawScene(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  sky(ctx, game);
  water(ctx, game);

  // Ambient swimmers, dimmer with depth.
  for (const s of game.swimmers) {
    const depthT = clamp((s.y - WY) / (H - WY), 0, 1);
    drawFish(ctx, s.sp, s.x, s.y, s.scale, s.dir, s.phase, {
      alpha: 0.92 - depthT * 0.34,
    });
  }
  // The interested / hooked fish, full colour.
  if (game.fish && (game.mode === 'waiting' || game.mode === 'bite' || game.mode === 'fight')) {
    const f = game.fish;
    const leap = game.mode === 'fight' && game.distance < 6.5
      ? Math.max(0, Math.sin(game.time * 5.2)) * 46 : 0;
    drawFish(ctx, f.sp, f.x, f.y - leap, f.scale * 1.06, f.dir, game.time * 9);
    if (leap > 18 && Math.random() < 0.5) game.particles.splash(f.x, WY + 4, 5, 0.6);
  }

  game.particles.drawWaterFx(ctx);
  reedsAndBuoy(ctx, game);
  const tip = pierAndAngler(ctx, game);
  lineAndBobber(ctx, game, tip);

  // The landed fish held up for the camera moment.
  if (game.mode === 'landed' && game.lastCatch) {
    const f = game.lastCatch;
    const t = clamp(game.landedT / 0.45, 0, 1);
    const fy = lerp(WY - 10, 196, t);
    drawFish(ctx, f.sp, 452, fy, f.scale * 1.25, 1, game.time * 12);
    ctx.strokeStyle = 'rgba(240,250,255,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(430, 150, 452 + 46 * f.scale, fy - 4);
    ctx.stroke();
  }

  game.particles.drawAirFx(ctx);

  // Phase tint over everything but the HUD.
  ctx.fillStyle = game.phase.tint;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

export { HELP_LINES };
