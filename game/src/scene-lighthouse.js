// scene-lighthouse.js — inside the tower: stone walls, the great lens,
// the keeper's logbook, and a window onto the ship that needs the light.

import { W, H, glow, roundedRect, seeded } from "./paint.js";
import { state, has } from "./state.js";
import { paintShip } from "./scene-harbor.js";

export function paintLighthouseRoom(ctx, t) {
  // stone wall
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, "#3d3a5e");
  wall.addColorStop(0.7, "#2e2b4c");
  wall.addColorStop(1, "#221f3c");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  const rnd = seeded(60606);
  ctx.strokeStyle = "rgba(12,10,32,.5)";
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 9; row++) {
    const y = 26 + row * 52;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (row % 2) * 70; x < W; x += 140) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 52); ctx.stroke();
    }
  }
  ctx.fillStyle = "rgba(255,235,200,.05)";
  for (let i = 0; i < 60; i++) ctx.fillRect(rnd() * W, rnd() * 430, 26 + rnd() * 50, 9);
  // curved tower ribs
  for (const rx of [70, 1210]) {
    const rib = ctx.createLinearGradient(rx - 40, 0, rx + 40, 0);
    rib.addColorStop(0, "rgba(10,8,28,0)");
    rib.addColorStop(0.5, "rgba(10,8,28,.5)");
    rib.addColorStop(1, "rgba(10,8,28,0)");
    ctx.fillStyle = rib;
    ctx.fillRect(rx - 40, 0, 80, H);
  }

  paintArchedWindow(ctx, 941, 232, t);
  paintLogbookTable(ctx, t);
  paintShelf(ctx, t);
  paintGreatLamp(ctx, t);
  paintExitDoor(ctx, t);

  // floorboards + braided rug
  const floor = ctx.createLinearGradient(0, 442, 0, H);
  floor.addColorStop(0, "#5d4030");
  floor.addColorStop(1, "#2e1e16");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 442, W, H - 442);
  ctx.strokeStyle = "rgba(0,0,0,.45)";
  ctx.lineWidth = 2;
  for (let x = -30; x < W + 50; x += 104) {
    ctx.beginPath(); ctx.moveTo(x, 442); ctx.lineTo(x - 26, H); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,214,150,.2)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 444); ctx.lineTo(W, 444); ctx.stroke();
  for (const [rx, rw, colour] of [[650, 430, "#7a3444"], [650, 356, "#a8543a"], [650, 282, "#31536e"], [650, 208, "#c9a44d"]]) {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(rx, 488, rw / 2, 21, 0, 0, Math.PI * 2); ctx.fill();
  }

  // hanging lanterns + framed chart of the reef
  for (const lx of [250, 1050]) {
    ctx.strokeStyle = "#17142e";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 52); ctx.stroke();
    glow(ctx, lx, 72, 92, "255,196,92", 0.5);
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(lx, 72, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2a2118";
    ctx.lineWidth = 2.6;
    ctx.strokeRect(lx - 14, 56, 28, 34);
    ctx.fillStyle = "#2a2118";
    ctx.fillRect(lx - 17, 50, 34, 7);
    ctx.fillRect(lx - 17, 90, 34, 7);
  }
  paintReefChart(ctx, 430, 96);
  // coiled rope + bucket in the corner
  ctx.strokeStyle = "#c8b18a";
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(92, 472 - i * 7, 38 - i * 6, 12 - i * 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function paintArchedWindow(ctx, cx, cy, t) {
  const w = 150, h = 208;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy - h / 4);
  ctx.quadraticCurveTo(cx, cy - h / 2 - 34, cx + w / 2, cy - h / 4);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  sky.addColorStop(0, "#141a44");
  sky.addColorStop(0.62, "#37507e");
  sky.addColorStop(1, "#1d4066");
  ctx.fillStyle = sky;
  ctx.fillRect(cx - w / 2, cy - h / 2 - 40, w, h + 40);
  const rnd = seeded(31337);
  ctx.fillStyle = "#eef1ff";
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.4 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(cx - w / 2 + rnd() * w, cy - h / 2 + rnd() * h * 0.55, 1 + rnd() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fdf3d0";
  ctx.beginPath(); ctx.arc(cx + 42, cy - 74, 17, 0, Math.PI * 2); ctx.fill();
  // sea + the waiting ship
  ctx.fillStyle = "#16355c";
  ctx.fillRect(cx - w / 2, cy + 52, w, h / 2);
  ctx.strokeStyle = "rgba(200,222,255,.5)";
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const y = cy + 62 + rnd() * 36;
    const x = cx - w / 2 + rnd() * (w - 34);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18 + rnd() * 20, y); ctx.stroke();
  }
  paintShip(ctx, cx - 8, cy + 56, 0.42, "#0e1430", true, t);
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = "#241a12";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy - h / 4);
  ctx.quadraticCurveTo(cx, cy - h / 2 - 34, cx + w / 2, cy - h / 4);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy - h / 2 - 12); ctx.lineTo(cx, cy + h / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - w / 2, cy + 6); ctx.lineTo(cx + w / 2, cy + 6); ctx.stroke();
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(cx - w / 2 - 12, cy + h / 2, w + 24, 12);
  // plant on the sill, because keepers are optimists
  ctx.fillStyle = "#a8543a";
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + h / 2); ctx.lineTo(cx - 52, cy + h / 2 - 24);
  ctx.lineTo(cx - 30, cy + h / 2 - 24); ctx.lineTo(cx - 36, cy + h / 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a8a5e";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (const dx of [-14, -6, 2, 9]) {
    ctx.beginPath();
    ctx.moveTo(cx - 45, cy + h / 2 - 24);
    ctx.quadraticCurveTo(cx - 45 + dx, cy + h / 2 - 44, cx - 45 + dx * 1.7, cy + h / 2 - 52);
    ctx.stroke();
  }
}

function paintLogbookTable(ctx, t) {
  // desk
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(128, 404, 186, 14);
  ctx.fillRect(140, 418, 14, 58);
  ctx.fillRect(288, 418, 14, 58);
  ctx.fillStyle = "rgba(255,220,170,.16)";
  ctx.fillRect(128, 404, 186, 4);
  // open logbook
  ctx.save();
  ctx.translate(213, 396);
  ctx.rotate(-0.03);
  ctx.fillStyle = "#7a2d2d";
  roundedRect(ctx, -72, -16, 144, 30, 5); ctx.fill();
  ctx.fillStyle = "#f6ecd2";
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.quadraticCurveTo(-36, -20, -66, -13);
  ctx.lineTo(-66, 9);
  ctx.quadraticCurveTo(-36, 3, 0, 10);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.quadraticCurveTo(36, -20, 66, -13);
  ctx.lineTo(66, 9);
  ctx.quadraticCurveTo(36, 3, 0, 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(70,58,90,.7)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-58, -7 + i * 7); ctx.lineTo(-10, -7 + i * 7 - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -9 + i * 7); ctx.lineTo(56 - i * 9, -9 + i * 7); ctx.stroke();
  }
  ctx.restore();
  // candle + inkwell + spectacles
  glow(ctx, 300, 366, 58, "255,196,92", 0.55);
  ctx.fillStyle = "#f2e8cf";
  ctx.fillRect(294, 372, 12, 32);
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath();
  ctx.ellipse(300, 364 + Math.sin(t * 8) * 1.2, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.ellipse(300, 366, 1.8, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c2349";
  ctx.fillRect(146, 388, 18, 16);
  ctx.strokeStyle = "#c9a44d";
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(158, 396, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(178, 396, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(166, 394); ctx.lineTo(170, 394); ctx.stroke();
  // chair with Elias's spare coat
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(196, 428, 52, 10);
  ctx.fillRect(200, 438, 9, 40);
  ctx.fillRect(236, 438, 9, 40);
  ctx.fillRect(196, 384, 10, 48);
  ctx.fillStyle = "#31536e";
  ctx.beginPath();
  ctx.moveTo(192, 388); ctx.quadraticCurveTo(222, 378, 240, 392);
  ctx.lineTo(246, 446); ctx.quadraticCurveTo(220, 454, 196, 446);
  ctx.closePath(); ctx.fill();
}

function paintShelf(ctx, t) {
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(336, 318, 124, 12);
  ctx.beginPath();
  ctx.moveTo(348, 330); ctx.lineTo(348, 356); ctx.lineTo(372, 330);
  ctx.moveTo(448, 330); ctx.lineTo(448, 356); ctx.lineTo(424, 330);
  ctx.fill();
  // jars, a spare wick, a tin of biscuits (empty, Miso)
  const jars = [[356, "#7a9a8a"], [384, "#a87a9a"], [438, "#8aa87a"]];
  for (const [jx, colour] of jars) {
    ctx.fillStyle = colour;
    roundedRect(ctx, jx, 282, 22, 36, 5); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.fillRect(jx + 4, 286, 5, 28);
    ctx.fillStyle = "#3a2c1c";
    ctx.fillRect(jx + 2, 276, 18, 7);
  }
  if (!state.flags.oilCanTaken) {
    // the oil can itself, waiting
    ctx.fillStyle = "#7d8aa8";
    ctx.beginPath();
    ctx.moveTo(404, 318); ctx.lineTo(404, 288); ctx.lineTo(414, 278);
    ctx.lineTo(428, 278); ctx.lineTo(436, 288); ctx.lineTo(436, 318);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#93a3c2";
    ctx.fillRect(404, 288, 10, 30);
    ctx.fillStyle = "#4c568c";
    ctx.fillRect(416, 268, 11, 11);
    ctx.strokeStyle = "#4c568c";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(436, 292); ctx.lineTo(450, 282); ctx.stroke();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath();
    ctx.moveTo(420, 292);
    ctx.quadraticCurveTo(427, 302, 420, 309);
    ctx.quadraticCurveTo(413, 302, 420, 292);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(20,16,40,.4)";
    ctx.beginPath(); ctx.ellipse(420, 316, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // second shelf: books + a tiny ship in a bottle
  ctx.fillStyle = "#4a3018";
  ctx.fillRect(336, 238, 124, 10);
  const bookColours = ["#7a2d2d", "#31536e", "#4a6a4a", "#8e5a14", "#5e3a6e"];
  bookColours.forEach((colour, i) => {
    ctx.fillStyle = colour;
    const bh = 40 + (i % 3) * 6;
    ctx.fillRect(344 + i * 17, 238 - bh, 14, bh);
    ctx.fillStyle = "rgba(255,233,184,.75)";
    ctx.fillRect(344 + i * 17, 238 - bh + 6, 14, 3);
  });
  ctx.strokeStyle = "rgba(190,220,240,.75)";
  ctx.lineWidth = 2.4;
  roundedRect(ctx, 434, 206, 24, 32, 9); ctx.stroke();
  ctx.fillStyle = "#fdf3da";
  ctx.beginPath();
  ctx.moveTo(446, 212); ctx.lineTo(446, 228); ctx.lineTo(456, 228);
  ctx.closePath(); ctx.fill();
}

function paintGreatLamp(ctx, t) {
  const cx = 650;
  const lit = state.flags.lampLit;
  // pedestal + reservoir
  ctx.fillStyle = "#2c2c44";
  ctx.beginPath();
  ctx.moveTo(cx - 78, 448); ctx.lineTo(cx - 52, 368); ctx.lineTo(cx + 52, 368); ctx.lineTo(cx + 78, 448);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,220,170,.12)";
  ctx.fillRect(cx - 52, 368, 18, 80);
  ctx.fillStyle = "#3d3d5c";
  ctx.fillRect(cx - 88, 440, 176, 12);
  // reservoir gauge: empty, then amber-full
  ctx.fillStyle = "#17142e";
  roundedRect(ctx, cx - 34, 392, 68, 34, 7); ctx.fill();
  if (state.flags.oilPoured || lit) {
    const oil = ctx.createLinearGradient(0, 396, 0, 424);
    oil.addColorStop(0, "#ffb84d"); oil.addColorStop(1, "#c97a1e");
    ctx.fillStyle = oil;
    roundedRect(ctx, cx - 30, 400, 60, 22, 5); ctx.fill();
  }
  ctx.strokeStyle = "#c9a44d";
  ctx.lineWidth = 2.6;
  roundedRect(ctx, cx - 34, 392, 68, 34, 7); ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "700 11px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.flags.oilPoured || lit ? "OIL ✓" : "OIL — EMPTY", cx, 388);
  ctx.textAlign = "left";
  // gears at the base
  gear(ctx, cx - 96, 414, 27, t * 0.4, "#8e7a3a");
  gear(ctx, cx + 96, 420, 21, -t * 0.55, "#6e5c2a");
  // the great Fresnel lens
  const lensY = 262, lensH = 196, lensW = 168;
  if (lit) glow(ctx, cx, lensY, 300, "255,214,130", 0.85);
  const glass = ctx.createLinearGradient(cx - lensW / 2, 0, cx + lensW / 2, 0);
  if (lit) {
    glass.addColorStop(0, "#c97a1e");
    glass.addColorStop(0.5, "#fff3cf");
    glass.addColorStop(1, "#c97a1e");
  } else {
    glass.addColorStop(0, "#2c3a5e");
    glass.addColorStop(0.5, "#54688f");
    glass.addColorStop(1, "#26304f");
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - lensW / 2, lensY + lensH / 2);
  ctx.quadraticCurveTo(cx - lensW / 2 - 16, lensY, cx - lensW / 2, lensY - lensH / 2);
  ctx.lineTo(cx + lensW / 2, lensY - lensH / 2);
  ctx.quadraticCurveTo(cx + lensW / 2 + 16, lensY, cx + lensW / 2, lensY + lensH / 2);
  ctx.closePath(); ctx.fill();
  // prism rings
  ctx.strokeStyle = lit ? "rgba(160,90,20,.55)" : "rgba(190,214,255,.4)";
  ctx.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    const y = lensY + i * 21;
    const bulge = 14 * (1 - Math.abs(i) / 5);
    ctx.beginPath();
    ctx.moveTo(cx - lensW / 2 - bulge, y);
    ctx.quadraticCurveTo(cx, y + 9, cx + lensW / 2 + bulge, y);
    ctx.stroke();
  }
  // vertical brass ribs holding the prism panels
  ctx.strokeStyle = "rgba(120,84,30,.65)";
  ctx.lineWidth = 4;
  for (const dx of [-56, 0, 56]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, lensY - lensH / 2 + 4);
    ctx.quadraticCurveTo(cx + dx * 1.14, lensY, cx + dx, lensY + lensH / 2 - 4);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 48, lensY - 78);
  ctx.quadraticCurveTo(cx - 62, lensY, cx - 46, lensY + 80);
  ctx.stroke();
  // flame at the heart
  if (lit) {
    const flicker = 1 + Math.sin(t * 7.7) * 0.07;
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath();
    ctx.ellipse(cx, lensY + 8, 26, 52 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.ellipse(cx, lensY + 16, 13, 32 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    // beams through the room
    for (const dir of [-1, 1]) {
      const beam = ctx.createLinearGradient(cx, lensY, cx + dir * 560, lensY);
      beam.addColorStop(0, "rgba(255,226,160,.34)");
      beam.addColorStop(1, "rgba(255,226,160,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx, lensY);
      ctx.lineTo(cx + dir * 560, lensY - 96);
      ctx.lineTo(cx + dir * 560, lensY + 96);
      ctx.closePath(); ctx.fill();
    }
  } else {
    // cold wick
    ctx.strokeStyle = "#17142e";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, lensY + 44); ctx.lineTo(cx, lensY + 8); ctx.stroke();
    ctx.fillStyle = "#3d3d5c";
    ctx.fillRect(cx - 20, lensY + 42, 40, 14);
  }
  // brass frame + crown
  ctx.strokeStyle = "#a87f2e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - lensW / 2 - 8, lensY + lensH / 2 + 6);
  ctx.lineTo(cx + lensW / 2 + 8, lensY + lensH / 2 + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - lensW / 2 - 8, lensY - lensH / 2 - 6);
  ctx.lineTo(cx + lensW / 2 + 8, lensY - lensH / 2 - 6);
  ctx.stroke();
  ctx.fillStyle = "#8e6a24";
  ctx.beginPath();
  ctx.moveTo(cx - 54, lensY - lensH / 2 - 10);
  ctx.lineTo(cx, lensY - lensH / 2 - 52);
  ctx.lineTo(cx + 54, lensY - lensH / 2 - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b34d";
  ctx.beginPath(); ctx.arc(cx, lensY - lensH / 2 - 56, 7, 0, Math.PI * 2); ctx.fill();
  // pull lever
  ctx.strokeStyle = "#c9a44d";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 104, 448);
  ctx.lineTo(cx + 128, lit ? 402 : 382);
  ctx.stroke();
  ctx.fillStyle = "#b03a3a";
  ctx.beginPath(); ctx.arc(cx + 128, lit ? 402 : 382, 10, 0, Math.PI * 2); ctx.fill();
}

function gear(ctx, cx, cy, r, angle, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < 9; i++) {
    ctx.save();
    ctx.rotate((i / 9) * Math.PI * 2);
    ctx.fillRect(r - 4, -5, 11, 10);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#221f3c";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintExitDoor(ctx, t) {
  ctx.fillStyle = "#3a2a1a";
  ctx.beginPath();
  ctx.moveTo(1156, 486); ctx.lineTo(1156, 348);
  ctx.quadraticCurveTo(1198, 318, 1240, 348); ctx.lineTo(1240, 486);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#1d140d";
  ctx.lineWidth = 4;
  for (const dx of [1176, 1198, 1220]) {
    ctx.beginPath(); ctx.moveTo(dx, 340); ctx.lineTo(dx, 486); ctx.stroke();
  }
  ctx.strokeStyle = "#120d08";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1156, 486); ctx.lineTo(1156, 348);
  ctx.quadraticCurveTo(1198, 318, 1240, 348); ctx.lineTo(1240, 486);
  ctx.stroke();
  // round porthole of night + brass knob
  ctx.fillStyle = "#1d2a5e";
  ctx.beginPath(); ctx.arc(1198, 380, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#eef1ff";
  for (const [sx, sy] of [[-8, -6], [6, -10], [10, 4], [-4, 8]]) {
    ctx.beginPath(); ctx.arc(1198 + sx, 380 + sy, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#c9a44d";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(1198, 380, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#e8b34d";
  ctx.beginPath(); ctx.arc(1172, 428, 6, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 1198, 380, 40, "150,190,255", 0.25);
}

function paintReefChart(ctx, x, y) {
  ctx.fillStyle = "#e9dcba";
  ctx.fillRect(x, y, 118, 92);
  ctx.strokeStyle = "#6b4a2e";
  ctx.lineWidth = 5;
  ctx.strokeRect(x, y, 118, 92);
  ctx.strokeStyle = "rgba(70,100,140,.65)";
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x, y + i * 23); ctx.lineTo(x + 118, y + i * 23); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + i * 29, y); ctx.lineTo(x + i * 29, y + 92); ctx.stroke();
  }
  // reef teeth + safe channel
  ctx.fillStyle = "#8a5a4a";
  for (const [rx, ry] of [[18, 62], [38, 70], [58, 64], [80, 72], [98, 62]]) {
    ctx.beginPath();
    ctx.moveTo(x + rx - 9, y + ry + 12);
    ctx.lineTo(x + rx, y + ry - 10);
    ctx.lineTo(x + rx + 9, y + ry + 12);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#b03a3a";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 84);
  ctx.quadraticCurveTo(x + 58, y + 34, x + 104, y + 16);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#b03a3a";
  ctx.font = "700 10px Verdana, sans-serif";
  ctx.fillText("THE REEF", x + 34, y + 14);
}
