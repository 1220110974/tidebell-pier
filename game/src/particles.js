// Splashes, ripples, bubbles and the sparkle when a rare fish lands.

export class Particles {
  constructor() {
    this.drops = [];
    this.rings = [];
    this.bubbles = [];
    this.sparks = [];
  }

  splash(x, y, n = 26, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const sp = (60 + Math.random() * 190) * power;
      this.drops.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0, max: 0.45 + Math.random() * 0.5, r: 1.5 + Math.random() * 3,
      });
    }
    this.ring(x, y, 10, 90 * power);
  }

  ring(x, y, r0 = 6, r1 = 70) {
    this.rings.push({ x, y, r: r0, r1, life: 0, max: 1.1 });
  }

  bubble(x, y) {
    this.bubbles.push({ x, y, r: 2 + Math.random() * 4, life: 0, max: 2.4, wob: Math.random() * 6.28 });
  }

  sparkle(x, y, n = 18, colour = '#ffd76a') {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * 110;
      this.sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0, max: 0.6 + Math.random() * 0.7, colour,
      });
    }
  }

  update(dt) {
    for (const d of this.drops) {
      d.life += dt; d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    }
    this.drops = this.drops.filter((d) => d.life < d.max);
    for (const r of this.rings) { r.life += dt; r.r += (r.r1 - r.r) * dt * 2.4; }
    this.rings = this.rings.filter((r) => r.life < r.max);
    for (const b of this.bubbles) { b.life += dt; b.y -= 26 * dt; b.x += Math.sin(b.wob + b.life * 5) * 8 * dt; }
    this.bubbles = this.bubbles.filter((b) => b.life < b.max);
    for (const s of this.sparks) {
      s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 90 * dt;
    }
    this.sparks = this.sparks.filter((s) => s.life < s.max);
  }

  drawWaterFx(ctx) {
    ctx.save();
    for (const r of this.rings) {
      const a = 0.5 * (1 - r.life / r.max);
      ctx.strokeStyle = `rgba(230,250,255,${a})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const b of this.bubbles) {
      ctx.strokeStyle = 'rgba(220,245,255,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAirFx(ctx) {
    ctx.save();
    for (const d of this.drops) {
      ctx.fillStyle = `rgba(225,248,255,${0.85 * (1 - d.life / d.max)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of this.sparks) {
      const a = 1 - s.life / s.max;
      ctx.fillStyle = s.colour;
      ctx.globalAlpha = a;
      const r = 3.2 * a + 0.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - r * 1.8);
      ctx.lineTo(s.x + r * 0.55, s.y);
      ctx.lineTo(s.x, s.y + r * 1.8);
      ctx.lineTo(s.x - r * 0.55, s.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
