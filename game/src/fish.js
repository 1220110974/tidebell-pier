// Drawing a fish that looks like its species: perch stripes, a koi's
// patches, an eel's ribbon body, an angler's lamp, the Tidebell's bell.

export function drawFish(ctx, sp, x, y, scale, dir, phase, opts = {}) {
  const L = 92 * sp.len * scale;
  const D = 46 * sp.deep * scale * (sp.flat ? 1.5 : 1);
  const wig = Math.sin(phase) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.silhouette) {
    ctx.fillStyle = opts.silhouette;
    ctx.strokeStyle = opts.silhouette;
  }

  const body = opts.silhouette || sp.body;
  const fin = opts.silhouette || sp.fin;
  const belly = opts.silhouette || sp.belly;

  if (sp.eel) {
    ctx.strokeStyle = body;
    ctx.lineWidth = D * 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const px = -L / 2 + t * L;
      const py = Math.sin(phase * 1.4 + t * 5.2) * D * 0.55 * (1 - t * 0.4);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = fin;
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const px = -L / 2 + t * L;
      const py = Math.sin(phase * 1.4 + t * 5.2) * D * 0.55 * (1 - t * 0.4) - D * 0.42;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    // Tail fin, wagging.
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.42, 0);
    ctx.quadraticCurveTo(-L * 0.72, -D * (0.75 + wig), -L * 0.66, -D * 0.1);
    ctx.quadraticCurveTo(-L * 0.6, 0, -L * 0.66, D * 0.1);
    ctx.quadraticCurveTo(-L * 0.72, D * (0.75 - wig), -L * 0.42, 0);
    ctx.fill();
    // Dorsal fin.
    ctx.beginPath();
    ctx.moveTo(-L * 0.18, -D * 0.42);
    ctx.quadraticCurveTo(L * 0.02, -D * 1.02, L * 0.24, -D * 0.4);
    ctx.quadraticCurveTo(0, -D * 0.3, -L * 0.18, -D * 0.42);
    ctx.fill();
    // Body.
    const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
    grad.addColorStop(0, body);
    grad.addColorStop(0.62, body);
    grad.addColorStop(1, belly);
    ctx.fillStyle = opts.silhouette || grad;
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, 0);
    ctx.quadraticCurveTo(-L * 0.1, -D * 0.62, L * 0.3, -D * 0.34);
    ctx.quadraticCurveTo(L * 0.52, -D * 0.08, L * 0.52, 0);
    ctx.quadraticCurveTo(L * 0.52, D * 0.12, L * 0.28, D * 0.36);
    ctx.quadraticCurveTo(-L * 0.12, D * 0.6, -L * 0.48, 0);
    ctx.fill();

    if (!opts.silhouette && sp.stripes) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(24,44,54,0.4)';
      for (let i = 0; i < sp.stripes; i++) {
        const sx = -L * 0.34 + (i / sp.stripes) * L * 0.72;
        ctx.beginPath();
        ctx.ellipse(sx, 0, L * 0.035, D * 0.55, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (!opts.silhouette && sp.patches) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = sp.fin;
      const spots = [[-0.2, -0.18, 0.16], [0.12, 0.1, 0.2], [0.34, -0.2, 0.11], [-0.02, -0.3, 0.1]];
      for (const [px, py, pr] of spots) {
        ctx.beginPath();
        ctx.ellipse(px * L, py * D, pr * L, pr * D * 1.4, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // Gill curve and pectoral fin.
    ctx.strokeStyle = opts.silhouette || 'rgba(20,40,50,0.35)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(L * 0.3, 0, D * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.16, D * 0.16);
    ctx.quadraticCurveTo(L * 0.02, D * (0.62 + wig), -L * 0.08, D * 0.3);
    ctx.quadraticCurveTo(L * 0.04, D * 0.14, L * 0.16, D * 0.16);
    ctx.fill();
  }

  if (!opts.silhouette) {
    // Eye, bright even underwater.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(L * 0.38, -D * 0.14, 4.6 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17242e';
    ctx.beginPath();
    ctx.arc(L * 0.395, -D * 0.14, 2.6 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Mouth.
    ctx.strokeStyle = 'rgba(20,40,50,0.55)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(L * 0.5, D * 0.06, 5 * scale, 0.4, 2.4);
    ctx.stroke();
    if (sp.whisker) {
      ctx.strokeStyle = belly;
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(L * 0.46, D * 0.22);
      ctx.quadraticCurveTo(L * 0.56, D * 0.42, L * 0.5, D * 0.58);
      ctx.stroke();
    }
    if (sp.lure) {
      ctx.strokeStyle = fin;
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.moveTo(L * 0.3, -D * 0.42);
      ctx.quadraticCurveTo(L * 0.52, -D * 0.95, L * 0.66, -D * 0.62);
      ctx.stroke();
      const glow = ctx.createRadialGradient(L * 0.66, -D * 0.6, 1, L * 0.66, -D * 0.6, 26 * scale);
      glow.addColorStop(0, 'rgba(255,240,170,0.95)');
      glow.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(L * 0.66, -D * 0.6, 26 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffedb0';
      ctx.beginPath();
      ctx.arc(L * 0.66, -D * 0.6, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    if (sp.bell) {
      // The little brass bell this fish is named for.
      ctx.strokeStyle = '#8a6d14';
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(L * 0.18, D * 0.34);
      ctx.lineTo(L * 0.18, D * 0.52);
      ctx.stroke();
      ctx.fillStyle = '#e8bc2e';
      ctx.beginPath();
      ctx.moveTo(L * 0.18 - 8 * scale, D * 0.78);
      ctx.quadraticCurveTo(L * 0.18 - 7 * scale, D * 0.5, L * 0.18, D * 0.5);
      ctx.quadraticCurveTo(L * 0.18 + 7 * scale, D * 0.5, L * 0.18 + 8 * scale, D * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a6d14';
      ctx.beginPath();
      ctx.arc(L * 0.18, D * 0.82, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  return { mouthX: x + dir * L * 0.52, mouthY: y };
}
