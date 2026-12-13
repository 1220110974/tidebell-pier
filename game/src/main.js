// Tidebell Pier boot: canvas, fixed-step loop, and photo-mode stages
// (?shot=cover|bite|catch|log) that pose real game states for screenshots.

import { VIEW, SPECIES } from './config.js';
import { Game } from './state.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle } from './hud.js';
import { makeInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');
const seed = Number(params.get('seed') || 7);
const game = new Game(seed);
const input = makeInput(game, canvas);

function giveCatch(spId, kg) {
  const sp = SPECIES.find((s) => s.id === spId);
  const f = {
    sp, kg, cm: Math.round(18 + kg * 9 + sp.len * 14),
    value: Math.round(sp.value * 1.2), x: 700, y: 420, dir: 1, phase: 1, scale: 1,
  };
  game.creel.push(f);
  game.caughtTotal += 1;
  const entry = game.log[sp.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  game.log[sp.id] = entry;
  return f;
}

// Pose the exact states the screenshots promise: every pixel is the
// game's own render of a state a player can reach.
function stageShot(name) {
  input.started = true;
  game.coins = 64;
  game.day = 2;
  const restock = () => {
    game.swimmers = [];
    for (let i = 0; i < 7; i++) game.swimmers.push(game.newSwimmer(true));
  };
  if (name === 'cover') {
    // Mid-fight at the buoy: line taut, a cod breaking the surface,
    // tension in the amber, creel counted, catch card from the last fish.
    game.spotIndex = 1;
    restock();
    game.clock = 0.3;
    game.baitIndex = 1;
    giveCatch('mackerel', 1.42);
    giveCatch('perch', 0.94);
    giveCatch('mackerel', 1.87);
    giveCatch('cod', 3.26);
    giveCatch('minnow', 0.31);
    giveCatch('mackerel', 1.15);
    game.lastCatch = game.creel[3];
    game.catchCardT = 99;
    const sp = SPECIES.find((s) => s.id === 'cod');
    game.mode = 'fight';
    game.fish = { sp, kg: 5.84, cm: 84, value: 26, x: 648, y: VIEW.waterY + 16, dir: -1, phase: 2, scale: 1.5 };
    game.distance = 5.4;
    game.tension = 0.72;
    game.surge = false;
    game.lean = -0.7;
    game.say('Harbour Cod on! Hold to reel — ease off when the line sings red.');
    for (let i = 0; i < 26; i++) game.particles.splash(648, VIEW.waterY + 4, 3, 1.05);
  } else if (name === 'bite') {
    // Reed shallows at dawn, bobber diving, the "!" up, koi below.
    game.spotIndex = 0;
    restock();
    game.clock = 0.1;
    game.baitIndex = 2;
    giveCatch('perch', 1.12);
    giveCatch('minnow', 0.28);
    game.mode = 'bite';
    game.bobber = { x: 864, y: VIEW.waterY + 6, vx: 0, vy: 0, dip: 20 };
    const sp = SPECIES.find((s) => s.id === 'koi');
    game.fish = { sp, kg: 2.4, cm: 54, value: 26, x: 812, y: VIEW.waterY + 62, dir: 1, phase: 1, scale: 1.05 };
    game.say('BITE! Strike now — SPACE!');
    game.particles.splash(864, VIEW.waterY + 4, 30, 0.9);
    game.particles.ring(864, VIEW.waterY + 6, 12, 96);
  } else if (name === 'catch') {
    // Lantern Rocks at dusk: the Tidebell held up, card and sparkle.
    game.spotIndex = 2;
    restock();
    game.clock = 0.72;
    game.baitIndex = 1;
    giveCatch('eel', 2.18);
    giveCatch('angler', 4.62);
    giveCatch('mackerel', 1.54);
    const bell = giveCatch('tidebell', 14.7);
    bell.scale = 1.02;
    game.lastCatch = bell;
    game.catchCardT = 99;
    game.mode = 'landed';
    game.landedT = 0.6;
    game.say('The Tidebell — 14.70 kg, worth 144c. The whole pier heard it ring.');
    game.particles.sparkle(452, 196, 36, '#ffd76a');
    game.particles.splash(330, VIEW.waterY + 2, 30, 1.1);
  } else if (name === 'log') {
    game.spotIndex = 2;
    restock();
    game.clock = 0.7;
    giveCatch('minnow', 0.34);
    giveCatch('perch', 1.48);
    giveCatch('koi', 2.86);
    giveCatch('mackerel', 1.92);
    giveCatch('cod', 5.41);
    giveCatch('eel', 3.12);
    giveCatch('angler', 6.08);
    game.gear = { rod: 1, line: 1, lure: 1, creel: 0 };
    game.coins = 87;
    game.panel = 'log';
    game.say('The log so far — two shadows still out there.');
  } else if (name === 'title') {
    game.spotIndex = 0;
    game.clock = 0.12;
    input.started = false;
  }
  // Let the water settle into the pose before the shutter.
  for (let i = 0; i < 40; i++) game.particles.update(1 / 30);
}

if (shot) stageShot(shot);

let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const step = 1 / 60;
  while (acc >= step) {
    if (!shot || shot === 'title') game.update(step, input);
    else {
      // Photo mode: keep the scene alive (waves, wiggle) without
      // letting the posed state wander off.
      game.time += step;
      game.particles.update(step);
      for (const s of game.swimmers) { s.phase += step * 4; s.x += s.dir * s.speed * step * 0.4; }
      if (game.mode === 'fight' && Math.random() < 0.24) {
        game.particles.splash(game.fish.x, VIEW.waterY + 4, 6, 0.8);
      }
    }
    acc -= step;
  }
  drawScene(ctx, game);
  drawHud(ctx, game);
  if (!input.started) drawTitle(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for play-testing from the console.
window.tidebell = { game, input };
