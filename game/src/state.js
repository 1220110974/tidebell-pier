// The day on the pier: casting, waiting, reading the bite, the fight,
// the catch, the creel, the log and the shop. Rendering only reads this.

import { SPOTS, BAITS, SPECIES, UPGRADES, PHASES, VIEW } from './config.js';
import { makeRng, clamp, lerp } from './rng.js';
import { Particles } from './particles.js';
import { sfx } from './audio.js';

export const ROD_BASE = { x: 252, y: 252 };   // hands on the pier
export const PIER_EDGE = 300;

export class Game {
  constructor(seed = 7) {
    this.rng = makeRng(seed);
    this.particles = new Particles();
    this.time = 0;
    this.day = 1;
    this.clock = 0.12;              // 0..1 across the day
    this.coins = 18;
    this.spotIndex = 0;
    this.baitIndex = 0;
    this.gear = { rod: 0, line: 0, lure: 0, creel: 0 };
    this.creel = [];                // fish kept today, unsold
    this.log = {};                  // speciesId -> {count, bestKg}
    this.caughtTotal = 0;
    this.earnedTotal = 0;
    this.panel = null;              // null | 'log'
    this.message = 'Hold SPACE to charge your cast.';
    this.messageT = 0;
    this.aimX = 820;
    this.lean = 0;                  // -1..1 rod lean while fighting
    this.shake = 0;
    this.resetCast();
    this.swimmers = [];
    for (let i = 0; i < 7; i++) this.swimmers.push(this.newSwimmer(true));
    this.lastCatch = null;
    this.catchCardT = 0;
  }

  get spot() { return SPOTS[this.spotIndex]; }
  get bait() { return BAITS[this.baitIndex]; }
  get phase() {
    const c = this.clock;
    if (c < 0.22) return PHASES[0];
    if (c < 0.58) return PHASES[1];
    if (c < 0.82) return PHASES[2];
    return PHASES[3];
  }

  resetCast() {
    this.mode = 'idle';             // idle|charging|flying|waiting|bite|fight|landed|lost
    this.power = 0;
    this.powerDir = 1;
    this.bobber = { x: ROD_BASE.x + 60, y: ROD_BASE.y - 40, vx: 0, vy: 0, dip: 0 };
    this.castTarget = null;
    this.waitT = 0;
    this.nibbleAt = 0;
    this.biteAt = 0;
    this.biteWindow = 0;
    this.fish = null;               // the hooked / interested fish
    this.tension = 0;
    this.strainT = 0;
    this.distance = 0;              // metres of line out while fighting
    this.fishStamina = 1;
    this.runDir = 0;
    this.runT = 0;
    this.surge = false;
    this.reelClickT = 0;
  }

  newSwimmer(anywhere = false) {
    const pool = SPECIES.filter((s) => s.spot === this.spot.id);
    const sp = pool.length ? this.rng.pick(pool) : this.rng.pick(SPECIES);
    const dir = this.rng.chance(0.5) ? 1 : -1;
    return {
      sp, dir,
      x: anywhere ? this.rng.range(380, 1220) : (dir > 0 ? 340 : 1260),
      y: this.rng.range(VIEW.waterY + 70, VIEW.h - 90),
      speed: this.rng.range(14, 34) * sp.speed,
      phase: this.rng.range(0, 6.28),
      scale: this.rng.range(0.55, 0.95),
      interested: false,
    };
  }

  say(text) { this.message = text; this.messageT = 4.5; }

  setSpot(i) {
    if (i === this.spotIndex || this.mode === 'fight') return;
    this.spotIndex = i;
    this.resetCast();
    this.swimmers = [];
    for (let k = 0; k < 7; k++) this.swimmers.push(this.newSwimmer(true));
    this.say(`${this.spot.name} — ${this.spot.blurb}`);
    sfx.ui();
  }

  setBait(i) {
    this.baitIndex = i;
    this.say(`${this.bait.name}${this.bait.cost ? ` (${this.bait.cost}c a cast)` : ''} — ${this.bait.blurb}`);
    sfx.ui();
  }

  // ---- casting -------------------------------------------------------
  startCharge() {
    if (this.mode !== 'idle' || this.panel) return;
    if (this.bait.cost > this.coins) {
      this.say(`No coins for ${this.bait.name}. Sell the creel in the log (L), or press Q for worms.`);
      return;
    }
    this.mode = 'charging';
    this.power = 0;
    this.powerDir = 1;
  }

  releaseCast() {
    if (this.mode === 'charging') {
      const p = this.power;
      if (this.bait.cost) this.coins -= this.bait.cost;
      const targetX = clamp(430 + p * 780 + (this.aimX - 820) * 0.18, 400, 1240);
      this.castTarget = { x: targetX, y: VIEW.waterY + 6 };
      this.bobber = { x: ROD_BASE.x + 96, y: ROD_BASE.y - 118, vx: 0, vy: 0, dip: 0 };
      this.castT = 0;
      this.castFrom = { ...this.bobber };
      this.mode = 'flying';
      sfx.cast();
    } else if (this.mode === 'bite') {
      this.strike();
    }
  }

  pressAction() {
    // A tap: strike on the bite, otherwise begin charging.
    if (this.mode === 'bite') { this.strike(); return; }
    if (this.mode === 'waiting') {
      // Striking at a nibble scares the fish — reading the bite matters.
      this.say('Too soon — that was only a nibble. The fish drifts off…');
      this.particles.splash(this.bobber.x, VIEW.waterY + 4, 12, 0.6);
      this.resetCast();
      this.mode = 'idle';
      sfx.splash();
      return;
    }
    this.startCharge();
  }

  landBobber() {
    this.mode = 'waiting';
    this.waitT = 0;
    const depthBonus = 1 + (this.bobber.x - 430) / 1600;
    const rate = this.spot.biteRate * this.bait.bite * (1 + this.gear.lure * 0.22) * depthBonus;
    this.biteAt = this.rng.range(2.6, 6.4) / rate;
    this.nibbleAt = this.biteAt * this.rng.range(0.35, 0.7);
    this.nibbled = false;
    this.fish = this.rollFish();
    this.particles.splash(this.bobber.x, VIEW.waterY + 4, 20, 0.8);
    this.particles.ring(this.bobber.x, VIEW.waterY + 6, 8, 84);
    sfx.plip();
    this.say('Bobber down. Watch it — nibbles lie, the dive does not.');
  }

  rollFish() {
    const hour = this.phase.id === 'dawn' ? 'day' : this.phase.id;
    const weighted = SPECIES.map((sp) => {
      let w = 10 / Math.pow(sp.rarity, 2.3);
      if (sp.spot === this.spot.id) w *= 6; else w *= 0.12;
      if (sp.bait === this.bait.id) w *= 2.0;
      if (sp.hour === hour) w *= 1.9;
      if (sp.rarity >= 3) w *= Math.sqrt(this.spot.rareBoost * this.bait.rare) * (1 + this.gear.lure * 0.3);
      if (sp.rarity >= 5) w *= 0.16;   // the Tidebell stays a legend, not a staple
      const castDepth = clamp((this.bobber.x - 430) / 780, 0, 1);
      if (sp.rarity >= 3) w *= 0.45 + castDepth;      // far casts reach rare water
      return { sp, w };
    });
    const total = weighted.reduce((a, b) => a + b.w, 0);
    let roll = this.rng.next() * total;
    let sp = weighted[0].sp;
    for (const { sp: s, w } of weighted) { roll -= w; if (roll <= 0) { sp = s; break; } }
    const sizeT = Math.pow(this.rng.next(), 1.6);
    const kg = lerp(sp.kg[0], sp.kg[1], sizeT);
    return {
      sp, kg,
      cm: Math.round(18 + kg * 9 + sp.len * 14),
      value: Math.max(1, Math.round(sp.value * (0.55 + sizeT * 1.15))),
      x: this.bobber.x + this.rng.range(-160, 160),
      y: VIEW.waterY + 90 + this.rng.range(0, 190) * this.spot.depth,
      dir: 1, phase: this.rng.range(0, 6.28), scale: 0.75 + sizeT * 0.75,
    };
  }

  // ---- the bite and the fight ---------------------------------------
  strike() {
    if (!this.fish) return;
    this.mode = 'fight';
    this.distance = clamp((this.bobber.x - PIER_EDGE) / 34, 5, 26);
    this.fishStamina = 0.55 + this.fish.sp.strength * 0.55 + this.fish.kg * 0.05;
    this.tension = 0.35;
    this.strainT = 0;
    this.runT = 0;
    this.runDir = this.rng.chance(0.5) ? -1 : 1;
    this.particles.splash(this.bobber.x, VIEW.waterY + 4, 34, 1.15);
    this.shake = 5;
    sfx.strike();
    sfx.splash(true);
    this.say(`Hooked — something ${this.fish.kg > 4 ? 'heavy' : 'lively'}! Hold to reel, ease off in the red.`);
  }

  fightStep(dt, input) {
    const f = this.fish;
    this.runT -= dt;
    if (this.runT <= 0) {
      this.runT = this.rng.range(0.9, 2.1);
      this.runDir = this.rng.pick([-1, -1, 0, 1, 1]);
      this.surge = this.rng.chance(0.32 + f.sp.strength * 0.16);
      if (this.surge) sfx.strain();
    }
    const leanHelp = 1 - Math.abs(this.lean - this.runDir) * 0.22;
    const fishPull = f.sp.strength * (this.surge ? 1.35 : 0.62) * (0.4 + this.fishStamina * 0.6);
    if (input.hold) {
      const reelPower = (0.85 + this.gear.rod * 0.2) * leanHelp;
      this.distance -= dt * (4.4 * reelPower - fishPull * 1.0);
      this.tension += dt * (0.3 + fishPull * 0.3) * (this.surge ? 1.45 : 1);
      this.fishStamina -= dt * 0.11 * (0.7 + this.gear.rod * 0.25) * (this.tension > 0.5 ? 1.6 : 1);
      this.reelClickT -= dt;
      if (this.reelClickT <= 0) { this.reelClickT = 0.09; sfx.reel(); }
    } else {
      this.distance += dt * fishPull * 1.15;
      this.tension -= dt * 0.85;
      this.fishStamina = Math.min(1.15, this.fishStamina + dt * 0.012);
    }
    this.tension = clamp(this.tension, 0.05, 1.12);
    this.distance = clamp(this.distance, 0, 46);

    // The fish itself: runs sideways, dives, breaks the surface when close.
    const targetX = clamp(PIER_EDGE + this.distance * 26 + this.runDir * 90, 360, 1230);
    f.x = lerp(f.x, targetX, dt * 1.7);
    const surfaceY = VIEW.waterY + 26;
    const deepY = VIEW.waterY + 120 + f.sp.strength * 90;
    f.y = lerp(f.y, this.distance < 7 ? surfaceY : deepY, dt * 1.4);
    f.dir = this.runDir === 0 ? f.dir : -this.runDir;
    if (this.rng.chance(dt * (this.surge ? 7 : 2.2))) {
      this.particles.splash(f.x, VIEW.waterY + 4, this.surge ? 22 : 10, this.surge ? 1.1 : 0.6);
      if (this.surge) sfx.splash();
    }
    if (this.rng.chance(dt * 3)) this.particles.bubble(f.x, f.y);

    if (this.tension >= 1) {
      this.strainT += dt;
      this.shake = Math.max(this.shake, 3);
      if (this.strainT > 0.55 + this.gear.line * 0.4) return this.loseFish('The line sang, then snapped. Ease off sooner in the red.');
    } else {
      this.strainT = Math.max(0, this.strainT - dt * 2);
    }
    if (this.distance >= 45) return this.loseFish('It ran for the deep and took the hook with it.');
    if (this.distance <= 0.4 || this.fishStamina <= 0) return this.landFish();
  }

  loseFish(why) {
    this.mode = 'lost';
    this.lostT = 1.6;
    this.say(why);
    sfx.snap();
    this.particles.splash(this.fish ? this.fish.x : this.bobber.x, VIEW.waterY + 4, 26, 1);
    this.fish = null;
  }

  landFish() {
    const f = this.fish;
    this.mode = 'landed';
    this.landedT = 0;
    this.creel.push(f);
    this.caughtTotal += 1;
    const entry = this.log[f.sp.id] || { count: 0, bestKg: 0 };
    entry.count += 1;
    entry.bestKg = Math.max(entry.bestKg, f.kg);
    this.log[f.sp.id] = entry;
    this.lastCatch = f;
    this.catchCardT = 5;
    this.particles.splash(PIER_EDGE + 30, VIEW.waterY + 2, 40, 1.3);
    this.particles.sparkle(430, 210, f.sp.rarity >= 3 ? 34 : 14,
      f.sp.rarity >= 4 ? '#ffd76a' : '#bfeaff');
    this.shake = 4;
    sfx.splash(true);
    sfx.catchFanfare(f.sp.rarity);
    this.say(`${f.sp.name} — ${f.kg.toFixed(2)} kg, worth ${this.sellValue(f)}c. In the creel (${this.creel.length}).`);
    this.fish = null;
  }

  sellValue(f) {
    return Math.round(f.value * (1 + this.gear.creel * 0.35));
  }

  sellCreel() {
    if (!this.creel.length) { this.say('The creel is empty — catch something first.'); return; }
    const total = this.creel.reduce((a, f) => a + this.sellValue(f), 0);
    this.coins += total;
    this.earnedTotal += total;
    this.creel = [];
    sfx.coin();
    this.say(`Sold the day's catch for ${total}c. Coins: ${this.coins}c.`);
  }

  buyUpgrade(id) {
    const up = UPGRADES.find((u) => u.id === id);
    const level = this.gear[id];
    if (!up || level >= up.max) return;
    const price = up.prices[level];
    if (this.coins < price) { this.say(`${up.name} needs ${price}c — you have ${this.coins}c.`); return; }
    this.coins -= price;
    this.gear[id] += 1;
    sfx.coin();
    this.say(`${up.name} Lv${this.gear[id]} — ${up.blurb}`);
  }

  newDay() {
    this.day += 1;
    this.clock = 0.08;
    this.resetCast();
    this.say(`Day ${this.day} on the pier. The tide bell rings somewhere out in the mist.`);
  }

  // ---- per-frame -----------------------------------------------------
  update(dt, input) {
    this.time += dt;
    this.clock = (this.clock + dt / 240) % 1;   // a four-minute day
    if (this.messageT > 0) this.messageT -= dt;
    if (this.catchCardT > 0) this.catchCardT -= dt;
    this.shake = Math.max(0, this.shake - dt * 14);
    this.particles.update(dt);
    this.lean = lerp(this.lean, input.lean || 0, dt * 8);

    for (const s of this.swimmers) {
      s.phase += dt * 4;
      const curious = (this.mode === 'waiting' || this.mode === 'bite') &&
        Math.abs(s.x - this.bobber.x) < 240;
      if (curious) {
        s.x = lerp(s.x, this.bobber.x + Math.sin(this.time * 0.9 + s.phase) * 70, dt * 0.55);
        s.y = lerp(s.y, VIEW.waterY + 74, dt * 0.5);
      } else {
        s.x += s.dir * s.speed * dt;
        s.y += Math.sin(s.phase * 0.6) * 7 * dt;
      }
      if (s.x < 330 || s.x > 1280) Object.assign(s, this.newSwimmer());
    }

    switch (this.mode) {
      case 'charging': {
        this.power += this.powerDir * dt * 0.85;
        if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
        if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
        break;
      }
      case 'flying': {
        this.castT += dt / 0.85;
        const t = Math.min(1, this.castT);
        this.bobber.x = lerp(this.castFrom.x, this.castTarget.x, t);
        this.bobber.y = lerp(this.castFrom.y, this.castTarget.y, t) - Math.sin(t * Math.PI) * 190;
        if (t >= 1) { this.bobber.y = VIEW.waterY + 6; this.landBobber(); }
        break;
      }
      case 'waiting': {
        this.waitT += dt;
        this.bobber.dip = Math.sin(this.time * 2.4) * 2.2;
        if (this.fish) {
          const f = this.fish;
          const close = clamp(this.waitT / this.biteAt, 0, 1);
          f.x = lerp(f.x, this.bobber.x + Math.sin(this.time * 1.3) * 46 * (1 - close), dt * 1.2);
          f.y = lerp(f.y, VIEW.waterY + 58, dt * 0.8);
          f.dir = f.x < this.bobber.x ? 1 : -1;
          if (this.rng.chance(dt * 1.6)) this.particles.bubble(f.x, f.y - 8);
        }
        if (!this.nibbled && this.waitT >= this.nibbleAt) {
          this.nibbled = true;
          this.bobber.dip = 9;
          this.particles.ring(this.bobber.x, VIEW.waterY + 6, 5, 46);
          sfx.nibble();
          this.say('A nibble… not yet. Wait for the dive.');
        }
        if (this.waitT >= this.biteAt) {
          this.mode = 'bite';
          this.biteWindow = 0.95;
          this.bobber.dip = 20;
          this.particles.splash(this.bobber.x, VIEW.waterY + 4, 18, 0.8);
          sfx.bite();
          this.say('BITE! Strike now — SPACE!');
        }
        break;
      }
      case 'bite': {
        this.biteWindow -= dt;
        this.bobber.dip = 20 + Math.sin(this.time * 26) * 3;
        if (this.biteWindow <= 0) {
          this.say('It spat the hook and melted into the green.');
          this.particles.splash(this.bobber.x, VIEW.waterY + 4, 14, 0.7);
          this.resetCast();
        }
        break;
      }
      case 'fight': this.fightStep(dt, input); break;
      case 'landed': {
        this.landedT += dt;
        if (this.landedT > 1.1) { this.mode = 'idle'; this.resetCast(); }
        break;
      }
      case 'lost': {
        this.lostT -= dt;
        if (this.lostT <= 0) this.resetCast();
        break;
      }
      default: break;
    }
  }
}
