// character.js — Elias the keeper and Miso the cat, drawn by silhouette.
// Both read at a glance when shrunk: his sou'wester hat, beard and lantern;
// her upright tail, ear tufts and the pale tip she is so proud of.

// Elias stands with his feet at (x, y). `walk` is 0 when idle, otherwise a
// phase in radians driving the leg swing and coat sway. `face` is ±1.
export function drawKeeper(ctx, x, y, face, walk, t, scale = 1) {
  const bob = walk ? Math.abs(Math.sin(walk)) * 3.2 : Math.sin(t * 1.6) * 0.9;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(face * scale, scale);

  // soft shadow
  ctx.fillStyle = "rgba(4,6,20,.42)";
  ctx.beginPath(); ctx.ellipse(0, bob + 3, 30, 7, 0, 0, Math.PI * 2); ctx.fill();

  const swing = walk ? Math.sin(walk) * 17 : 0;
  // legs + boots
  ctx.strokeStyle = "#232a4a";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -52); ctx.lineTo(7 - swing, -6); ctx.stroke();
  ctx.fillStyle = "#17110b";
  ctx.fillRect(-13 + swing, -9, 20, 8);
  ctx.fillRect(-2 - swing, -9, 20, 8);

  // long oilskin coat, flaring at the hem
  const sway = walk ? Math.sin(walk) * 3.5 : Math.sin(t * 1.6) * 1.2;
  const coat = ctx.createLinearGradient(0, -118, 0, -38);
  coat.addColorStop(0, "#31536e");
  coat.addColorStop(1, "#1d3349");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -116);
  ctx.quadraticCurveTo(-21, -78, -24 - sway, -40);
  ctx.quadraticCurveTo(0, -33, 25 - sway, -40);
  ctx.quadraticCurveTo(20, -80, 15, -116);
  ctx.quadraticCurveTo(0, -124, -15, -116);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,214,150,.5)"; // brass buttons
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#e8b34d";
    ctx.beginPath(); ctx.arc(5, -104 + i * 17, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(10,16,34,.55)";
  ctx.beginPath(); ctx.moveTo(2, -116); ctx.lineTo(2, -42); ctx.stroke();

  // scarf
  ctx.fillStyle = "#b03a3a";
  ctx.beginPath();
  ctx.ellipse(1, -117, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(8, -116, 8, 22 + Math.sin(t * 2.2) * 2);

  // back arm
  ctx.strokeStyle = "#27435c";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-13, -110);
  ctx.quadraticCurveTo(-24, -88, -19 - swing * 0.5, -66);
  ctx.stroke();

  // head, beard, sou'wester hat
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath(); ctx.arc(2, -130, 13.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e6e1d4"; // beard
  ctx.beginPath();
  ctx.moveTo(-9, -126);
  ctx.quadraticCurveTo(-8, -104, 3, -100);
  ctx.quadraticCurveTo(15, -104, 14, -126);
  ctx.quadraticCurveTo(3, -118, -9, -126);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#20263f"; // eye + brow
  ctx.beginPath(); ctx.arc(9, -132, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e6e1d4";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(4, -137); ctx.lineTo(13, -136); ctx.stroke();
  ctx.fillStyle = "#d99a2b"; // hat
  ctx.beginPath();
  ctx.ellipse(0, -141, 24, 6, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -141);
  ctx.quadraticCurveTo(-12, -160, 1, -161);
  ctx.quadraticCurveTo(15, -160, 15, -141);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8e5a14";
  ctx.fillRect(-14, -146, 29, 5);

  // front arm holding the lantern out ahead
  ctx.strokeStyle = "#31536e";
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(13, -110);
  ctx.quadraticCurveTo(28, -96, 34, -80 + (walk ? Math.sin(walk) * 2.5 : 0));
  ctx.stroke();
  drawLantern(ctx, 38, -72 + (walk ? Math.sin(walk) * 2.5 : Math.sin(t * 1.8) * 1.4), t);

  ctx.restore();
}

function drawLantern(ctx, x, y, t) {
  const flicker = 0.86 + Math.sin(t * 9.3) * 0.07 + Math.sin(t * 23.7) * 0.05;
  const halo = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 58);
  halo.addColorStop(0, `rgba(255,196,92,${0.62 * flicker})`);
  halo.addColorStop(1, "rgba(255,196,92,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x - 58, y - 50, 116, 116);
  ctx.strokeStyle = "#2a2118";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 12); ctx.quadraticCurveTo(x, y - 20, x + 6, y - 12); ctx.stroke();
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(x - 9, y - 13, 18, 5);
  ctx.fillStyle = `rgba(255,${205 + Math.round(flicker * 30)},120,1)`;
  ctx.fillRect(x - 7.5, y - 8, 15, 19);
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 3.6, 6.5 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2a2118";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 8.5, y - 9, 17, 21);
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(x - 10, y + 12, 20, 5);
}

// Miso. `mood`: "sit" (tail curled, judging you), "follow" (trotting),
// "proud" (tail high, after being fed), "sleep" (a loaf with ears).
export function drawCat(ctx, x, y, face, mood, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * scale, scale);
  ctx.fillStyle = "rgba(4,6,20,.42)";
  ctx.beginPath(); ctx.ellipse(0, 3, 27, 6, 0, 0, Math.PI * 2); ctx.fill();

  const fur = "#3d3a52";
  const furLight = "#575372";
  const cream = "#f2e3c2";

  if (mood === "sleep") {
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(0, -13, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,220,170,.55)"; // dawn rim-light on the loaf
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, -13, 34, 16, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.arc(26, -17, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,220,170,.55)";
    ctx.beginPath(); ctx.arc(26, -17, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ears(ctx, 26, -27, fur);
    ctx.strokeStyle = furLight; // tail wrapped round
    ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(2, -10, 31, 0.25, 1.9); ctx.stroke();
    ctx.strokeStyle = cream;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(30, -18, 4.5, 0.15, Math.PI - 0.4); ctx.stroke(); // closed eye
    ctx.fillStyle = "rgba(220,228,255,.75)";
    ctx.font = "italic 700 15px Georgia, serif";
    ctx.fillText("z", 44, -38 + Math.sin(t * 1.4) * 2.5);
    ctx.font = "italic 700 11px Georgia, serif";
    ctx.fillText("z", 54, -50 + Math.sin(t * 1.4 + 1) * 2.5);
    ctx.restore();
    return;
  }

  const trot = mood === "follow" ? Math.sin(t * 11) : 0;
  const bodyY = mood === "follow" ? -30 + Math.abs(Math.cos(t * 11)) * -2.5 : -27;
  // tail: curled when sitting, high and proud after a fish
  ctx.strokeStyle = fur;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (mood === "proud" || mood === "follow") {
    const wave = Math.sin(t * 3.1) * 6;
    ctx.moveTo(-26, bodyY + 8);
    ctx.quadraticCurveTo(-42, bodyY - 16, -34 + wave, bodyY - 44);
  } else {
    ctx.moveTo(-24, -6);
    ctx.quadraticCurveTo(-46, -4, -40, -22 + Math.sin(t * 2.3) * 2);
  }
  ctx.stroke();
  ctx.strokeStyle = cream; // pale tail tip
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (mood === "proud" || mood === "follow") {
    const wave = Math.sin(t * 3.1) * 6;
    ctx.moveTo(-36 + wave * 0.8, bodyY - 34);
    ctx.lineTo(-34 + wave, bodyY - 44);
  } else {
    ctx.moveTo(-42, -15);
    ctx.lineTo(-40, -22 + Math.sin(t * 2.3) * 2);
  }
  ctx.stroke();

  // legs
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7.5;
  if (mood === "follow") {
    for (const [lx, ph] of [[-18, 0], [-9, Math.PI], [14, Math.PI], [22, 0]]) {
      ctx.beginPath();
      ctx.moveTo(lx, bodyY + 10);
      ctx.lineTo(lx + Math.sin(t * 11 + ph) * 9, -2);
      ctx.stroke();
    }
  } else {
    ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(18, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, -26); ctx.lineTo(28, -2); ctx.stroke();
    ctx.fillStyle = cream; // white socks
    ctx.fillRect(13, -6, 11, 5);
    ctx.fillRect(23, -6, 11, 5);
  }

  // body + chest patch: trotting is horizontal, sitting is upright
  ctx.fillStyle = fur;
  ctx.beginPath();
  if (mood === "follow") {
    ctx.ellipse(0, bodyY, 31, 19, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(-7, -30, 25, 29, -0.14, 0, Math.PI * 2); // upright torso
    ctx.ellipse(-17, -13, 22, 15, 0.25, 0, Math.PI * 2); // haunch
  }
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(17, bodyY + 5, 10, 13, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = furLight; // tabby stripes
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-14 + i * 11, bodyY - 4, 9, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }

  // head
  const hx = mood === "follow" ? 27 : 13;
  const hy = mood === "follow" ? bodyY - 17 : -62;
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.arc(hx, hy, 15.5, 0, Math.PI * 2); ctx.fill();
  ears(ctx, hx, hy - 11, fur);
  ctx.fillStyle = cream; // muzzle
  ctx.beginPath(); ctx.ellipse(hx + 8, hy + 6, 8.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e58aa5"; // nose
  ctx.beginPath();
  ctx.moveTo(hx + 12, hy + 2); ctx.lineTo(hx + 17, hy + 2); ctx.lineTo(hx + 14.5, hy + 6);
  ctx.closePath(); ctx.fill();
  // eyes: green, half-lidded when sitting in judgement
  const lid = mood === "sit" ? 0.45 : 0.08;
  for (const ex of [hx + 3, hx + 12.5]) {
    ctx.fillStyle = "#9be7a8";
    ctx.beginPath(); ctx.ellipse(ex, hy - 2, 3.4, 4.2 * (1 - lid), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14241a";
    ctx.beginPath(); ctx.ellipse(ex, hy - 2, 1.15, 3.4 * (1 - lid), 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(242,227,194,.8)"; // whiskers
  ctx.lineWidth = 1.3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(hx + 13, hy + 5 + i * 2.5);
    ctx.lineTo(hx + 30, hy + 3 + i * 5);
    ctx.stroke();
  }
  // collar + bell
  ctx.strokeStyle = "#b03a3a";
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(hx - 3, hy + 11, 10, 0.25, Math.PI - 0.5); ctx.stroke();
  ctx.fillStyle = "#e8b34d";
  ctx.beginPath(); ctx.arc(hx + 4, hy + 20, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function ears(ctx, x, y, fur) {
  ctx.fillStyle = fur;
  for (const dx of [-9, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 6.5, y + 5);
    ctx.lineTo(x + dx, y - 11);
    ctx.lineTo(x + dx + 7, y + 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e58aa5";
    ctx.beginPath();
    ctx.moveTo(x + dx - 3, y + 3);
    ctx.lineTo(x + dx, y - 6);
    ctx.lineTo(x + dx + 3.5, y + 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = fur;
  }
}
