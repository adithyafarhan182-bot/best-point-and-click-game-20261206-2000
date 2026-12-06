// paint.js — small canvas brushes shared by every painted scene.
// All art in this game is procedural: gradients, silhouettes and sparkle,
// drawn fresh each frame so water, stars and lamplight can breathe.

export const W = 1280;
export const H = 512;

// Deterministic pseudo-random from a seed, so stars and stones never
// jump between frames (and staged screenshots are reproducible).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops, height = H) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, height);
}

export function stars(ctx, count, seed, t, maxY = 300, alpha = 1) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W;
    const y = rnd() * maxY;
    const r = 0.7 + rnd() * 1.7;
    const twinkle = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 1.93);
    ctx.globalAlpha = alpha * twinkle * (0.45 + rnd() * 0.55);
    ctx.fillStyle = rnd() > 0.82 ? "#ffe9b8" : "#eef1ff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.9) { // four-point sparkle on the brightest stars
      ctx.strokeStyle = "rgba(238,241,255,.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 3.2, y); ctx.lineTo(x + r * 3.2, y);
      ctx.moveTo(x, y - r * 3.2); ctx.lineTo(x, y + r * 3.2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function moon(ctx, x, y, r) {
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
  halo.addColorStop(0, "rgba(255,240,200,.5)");
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  ctx.fillStyle = "#fdf3d0";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(214,196,150,.55)";
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.18], [0.3, 0.35, 0.13], [0.12, -0.45, 0.1]]) {
    ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2); ctx.fill();
  }
}

// A soft pool of lamplight.
export function glow(ctx, x, y, r, colour = "255,184,77", strength = 0.55) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(${colour},${strength})`);
  g.addColorStop(0.55, `rgba(${colour},${strength * 0.32})`);
  g.addColorStop(1, `rgba(${colour},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Layered hill / headland silhouette with a hand-drawn ridge.
export function ridge(ctx, baseY, amp, colour, seed, jag = 0.5) {
  const rnd = seeded(seed);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-10, H);
  ctx.lineTo(-10, baseY);
  let y = baseY;
  for (let x = -10; x <= W + 40; x += 46) {
    y += (rnd() - 0.5) * amp * jag * 2;
    y = Math.max(baseY - amp, Math.min(baseY + amp * 0.4, y));
    ctx.quadraticCurveTo(x + 23, y - amp * 0.24, x + 46, y);
  }
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  ctx.fill();
}

// Open water: deep gradient plus drifting sparkle dashes and a light path.
export function sea(ctx, topY, t, palette, lightX = null) {
  const g = ctx.createLinearGradient(0, topY, 0, H);
  g.addColorStop(0, palette[0]);
  g.addColorStop(1, palette[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, topY, W, H - topY);
  const rnd = seeded(4242);
  for (let i = 0; i < 150; i++) {
    const y = topY + 6 + rnd() * (H - topY - 14);
    const depth = (y - topY) / (H - topY);
    const drift = Math.sin(t * 0.9 + i * 2.4) * (4 + depth * 16);
    const x = (rnd() * W + drift + W) % W;
    const len = 6 + depth * 34 * rnd();
    const nearLight = lightX !== null && Math.abs(x - lightX) < 90 + depth * 130;
    ctx.strokeStyle = nearLight
      ? `rgba(255,205,120,${0.35 + depth * 0.5})`
      : `rgba(190,214,255,${0.1 + depth * 0.3})`;
    ctx.lineWidth = 1 + depth * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
}

// Weathered dock planks across the foreground, with posts and rope.
export function dockPlanks(ctx, topY, tone = "#4a3423") {
  const g = ctx.createLinearGradient(0, topY, 0, H);
  g.addColorStop(0, tone);
  g.addColorStop(1, "#241610");
  ctx.fillStyle = g;
  ctx.fillRect(0, topY, W, H - topY);
  ctx.strokeStyle = "rgba(0,0,0,.5)";
  ctx.lineWidth = 2;
  for (let x = -40; x < W + 60; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - 34, H);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,214,150,.16)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, topY + 2); ctx.lineTo(W, topY + 2); ctx.stroke();
  const rnd = seeded(777);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  for (let i = 0; i < 46; i++) {
    ctx.fillRect(rnd() * W, topY + rnd() * (H - topY), 14 + rnd() * 40, 2);
  }
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A little harbour cottage with a lit window and a crooked chimney.
export function cottage(ctx, x, y, w, h, wall, roof, lit = true, seed = 1) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = "rgba(255,255,255,.07)";
  ctx.fillRect(x, y - h, w * 0.32, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - h);
  ctx.lineTo(x + w / 2, y - h - h * 0.52);
  ctx.lineTo(x + w + 9, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.fillRect(x + w * 0.68, y - h - h * 0.62, 11, h * 0.34);
  const rnd = seeded(seed);
  for (let i = 0; i < 3; i++) { // chimney smoke puffs
    ctx.globalAlpha = 0.16 - i * 0.04;
    ctx.fillStyle = "#dfe6ff";
    ctx.beginPath();
    ctx.arc(x + w * 0.72 + i * 9 + rnd() * 4, y - h - h * 0.68 - i * 13, 6 + i * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // door + window
  ctx.fillStyle = "#1d140d";
  ctx.fillRect(x + w * 0.12, y - h * 0.52, w * 0.24, h * 0.52);
  const wx = x + w * 0.56, wy = y - h * 0.74, ww = w * 0.3, wh = h * 0.34;
  ctx.fillStyle = lit ? "#ffd98a" : "#26304f";
  ctx.fillRect(wx, wy, ww, wh);
  if (lit) glow(ctx, wx + ww / 2, wy + wh / 2, 44, "255,190,90", 0.4);
  ctx.strokeStyle = "#1d140d";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
}

// Striped lighthouse tower; lampY is where the lens sits.
export function lighthouseTower(ctx, cx, baseY, topY, halfBase, halfTop, lit, t) {
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const f0 = i / bands, f1 = (i + 1) / bands;
    const y0 = baseY + (topY - baseY) * f0;
    const y1 = baseY + (topY - baseY) * f1;
    const h0 = halfBase + (halfTop - halfBase) * f0;
    const h1 = halfBase + (halfTop - halfBase) * f1;
    ctx.fillStyle = i % 2 === 0 ? "#e8e2d4" : "#b03a3a";
    ctx.beginPath();
    ctx.moveTo(cx - h0, y0); ctx.lineTo(cx + h0, y0);
    ctx.lineTo(cx + h1, y1); ctx.lineTo(cx - h1, y1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(20,16,48,.28)"; // shaded side
    ctx.beginPath();
    ctx.moveTo(cx + h0 * 0.35, y0); ctx.lineTo(cx + h0, y0);
    ctx.lineTo(cx + h1, y1); ctx.lineTo(cx + h1 * 0.35, y1);
    ctx.closePath(); ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = "#232946";
  ctx.fillRect(cx - halfTop - 13, topY - 8, (halfTop + 13) * 2, 9);
  for (let x = cx - halfTop - 10; x <= cx + halfTop + 10; x += 11) {
    ctx.fillRect(x, topY - 22, 3, 15);
  }
  ctx.fillRect(cx - halfTop - 13, topY - 24, (halfTop + 13) * 2, 4);
  const lampW = halfTop * 1.15, lampH = 44;
  ctx.fillStyle = lit ? "#ffe6a8" : "#2c3a5e";
  ctx.fillRect(cx - lampW / 2, topY - 24 - lampH, lampW, lampH);
  ctx.strokeStyle = "#161c38";
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - lampW / 2, topY - 24 - lampH, lampW, lampH);
  ctx.beginPath();
  ctx.moveTo(cx - lampW / 6, topY - 24 - lampH); ctx.lineTo(cx - lampW / 6, topY - 24);
  ctx.moveTo(cx + lampW / 6, topY - 24 - lampH); ctx.lineTo(cx + lampW / 6, topY - 24);
  ctx.stroke();
  ctx.fillStyle = "#8e2f35";
  ctx.beginPath();
  ctx.moveTo(cx - lampW / 2 - 9, topY - 24 - lampH);
  ctx.lineTo(cx, topY - 24 - lampH - 30);
  ctx.lineTo(cx + lampW / 2 + 9, topY - 24 - lampH);
  ctx.closePath(); ctx.fill();
  if (lit) {
    const lampY = topY - 24 - lampH / 2;
    glow(ctx, cx, lampY, 120, "255,214,130", 0.75);
    const sweep = Math.sin(t * 0.55) * 0.32;
    for (const dir of [-1, 1]) {
      const g = ctx.createLinearGradient(cx, lampY, cx + dir * 620, lampY + sweep * dir * 260);
      g.addColorStop(0, "rgba(255,226,160,.5)");
      g.addColorStop(1, "rgba(255,226,160,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, lampY);
      ctx.lineTo(cx + dir * 620, lampY + sweep * dir * 260 - 62);
      ctx.lineTo(cx + dir * 620, lampY + sweep * dir * 260 + 62);
      ctx.closePath(); ctx.fill();
    }
  }
  return topY - 24 - lampH / 2;
}

// A small fishing boat riding the swell.
export function rowboat(ctx, x, y, scale, t, hull = "#7a4a2b") {
  const bob = Math.sin(t * 1.3 + x * 0.01) * 4 * scale;
  const tilt = Math.sin(t * 1.1 + x * 0.02) * 0.035;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-86, 0); ctx.lineTo(86, 0); ctx.lineTo(62, 34); ctx.lineTo(-58, 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.14)";
  ctx.fillRect(-86, 0, 172, 7);
  ctx.fillStyle = "#5d3820";
  ctx.fillRect(-52, 6, 104, 8); // bench
  ctx.strokeStyle = "#3d2716";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(30, 4); ctx.lineTo(96, -34); ctx.stroke(); // oar
  ctx.fillStyle = "#c8b18a";
  ctx.beginPath(); ctx.ellipse(-30, 2, 20, 9, 0.2, 0, Math.PI * 2); ctx.fill(); // coiled rope
  ctx.strokeStyle = "rgba(61,39,22,.7)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-30, 2, 12, 5, 0.2, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // wake sparkle
  ctx.strokeStyle = "rgba(200,222,255,.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 40 * scale, 96 * scale, 8 * scale, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

// A gentle vignette so the painting's corners fall away like a stage.
export function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, "rgba(6,8,24,0)");
  g.addColorStop(1, "rgba(6,8,24,.34)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Wooden crate with cross-bracing; fish glint on top when full.
export function crate(ctx, x, y, w, h, withFish) {
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = "rgba(255,230,190,.14)";
  ctx.fillRect(x, y - h, w, 7);
  ctx.strokeStyle = "#5d3f22";
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 2, y - h + 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(x, y - h); ctx.lineTo(x + w, y);
  ctx.moveTo(x + w, y - h); ctx.lineTo(x, y);
  ctx.stroke();
  if (withFish) {
    for (let i = 0; i < 4; i++) {
      const fx = x + 16 + i * (w - 32) / 3;
      ctx.fillStyle = i % 2 ? "#b9c9d9" : "#93a9c4";
      ctx.beginPath();
      ctx.ellipse(fx, y - h - 3, 17, 6.5, -0.35 + i * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx + 15, y - h - 8); ctx.lineTo(fx + 26, y - h - 14); ctx.lineTo(fx + 24, y - h + 1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#16203c";
      ctx.beginPath(); ctx.arc(fx - 10, y - h - 5, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}
