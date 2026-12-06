// scene-harbor.js — the outdoor paintings: Lantern Cove at dusk, the
// dock under the stars, and the dawn Elias earns. One focal point each:
// the dark lighthouse, the oil barrel, the saved ship in first light.

import { W, H, skyGradient, stars, moon, glow, ridge, sea, dockPlanks, cottage, lighthouseTower, rowboat, crate, seeded } from "./paint.js";
import { state } from "./state.js";

export function paintHarbor(ctx, t) {
  // dusk sky, ember on the horizon
  skyGradient(ctx, [[0, "#191344"], [0.42, "#3a2a6b"], [0.66, "#8a4a72"], [0.8, "#e07a4a"], [1, "#f2a65a"]], 360);
  stars(ctx, 130, 1101, t, 250, 0.9);
  moon(ctx, 150, 74, 27);
  // thin dusk clouds
  ctx.fillStyle = "rgba(46,32,84,.55)";
  for (const [cx, cy, cw] of [[330, 92, 260], [700, 62, 320], [1020, 120, 240], [520, 150, 200]]) {
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t * 0.12 + cx) * 8, cy, cw / 2, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 9, cw / 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ridge(ctx, 318, 46, "#2c2456", 5150);
  ridge(ctx, 348, 30, "#1e1a42", 6161);
  sea(ctx, 348, t, ["#274a72", "#122a4a"], 150);
  // distant mail ship, a silhouette with one brave light
  paintShip(ctx, 300 + Math.sin(t * 0.05) * 6, 344, 0.34, "#141a38", true, t);

  // rocky point + lighthouse, the dark focal point
  ctx.fillStyle = "#232047";
  ctx.beginPath();
  ctx.moveTo(930, 512); ctx.lineTo(978, 392); ctx.lineTo(1030, 366);
  ctx.lineTo(1160, 366); ctx.lineTo(1226, 420); ctx.lineTo(1280, 452); ctx.lineTo(1280, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,190,120,.13)";
  ctx.beginPath();
  ctx.moveTo(978, 392); ctx.lineTo(1030, 366); ctx.lineTo(1160, 366); ctx.lineTo(1130, 392); ctx.lineTo(1010, 398);
  ctx.closePath(); ctx.fill();
  lighthouseTower(ctx, 1098, 386, 118, 62, 40, state.flags.lampLit, t);
  // lighthouse door + window
  ctx.fillStyle = state.flags.doorOpen ? "#ffd98a" : "#241a12";
  ctx.beginPath();
  ctx.moveTo(1078, 386); ctx.lineTo(1078, 344);
  ctx.quadraticCurveTo(1098, 326, 1118, 344); ctx.lineTo(1118, 386);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#120d08"; ctx.lineWidth = 3; ctx.stroke();
  if (!state.flags.doorOpen) {
    ctx.fillStyle = "#e8b34d";
    ctx.beginPath(); ctx.arc(1108, 366, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    glow(ctx, 1098, 362, 52, "255,200,110", 0.5);
  }
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(1088, 238, 20, 28);
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 2.5; ctx.strokeRect(1088, 238, 20, 28);

  // cottages along the cove
  cottage(ctx, 36, 442, 104, 96, "#4a3a5e", "#2c2144", true, 11);
  cottage(ctx, 148, 448, 88, 76, "#5e4450", "#38263a", true, 22);
  cottage(ctx, 640, 444, 92, 82, "#44506e", "#2a3350", false, 33);

  // notice board
  ctx.fillStyle = "#4a3423";
  ctx.fillRect(196, 356, 10, 96); ctx.fillRect(158, 356, 10, 96);
  ctx.fillStyle = "#6b4a2e";
  ctx.fillRect(126, 306, 112, 62);
  ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 3; ctx.strokeRect(126, 306, 112, 62);
  ctx.fillStyle = "#8a5f36";
  ctx.beginPath();
  ctx.moveTo(118, 306); ctx.lineTo(182, 282); ctx.lineTo(246, 306); ctx.closePath(); ctx.fill();
  for (const [nx, ny, nw, nh, tilt] of [[136, 314, 30, 40, -0.06], [172, 312, 30, 44, 0.04], [206, 316, 26, 36, 0.09]]) {
    ctx.save();
    ctx.translate(nx + nw / 2, ny + nh / 2); ctx.rotate(tilt);
    ctx.fillStyle = "#f2e8cf";
    ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
    ctx.fillStyle = "rgba(60,50,80,.65)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-nw / 2 + 4, -nh / 2 + 7 + i * 8, nw - 8 - (i % 2) * 6, 2.4);
    ctx.fillStyle = "#b03a3a";
    ctx.beginPath(); ctx.arc(0, -nh / 2 + 3, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  dockPlanks(ctx, 446);
  // harbour lamp post
  ctx.fillStyle = "#1c2138";
  ctx.fillRect(572, 300, 9, 156);
  ctx.beginPath();
  ctx.moveTo(576, 300); ctx.quadraticCurveTo(576, 272, 600, 268); ctx.lineWidth = 7;
  ctx.strokeStyle = "#1c2138"; ctx.stroke();
  glow(ctx, 604, 282, 86, "255,196,92", 0.65);
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(604, 282, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c2138";
  ctx.beginPath();
  ctx.moveTo(588, 272); ctx.lineTo(604, 256); ctx.lineTo(620, 272); ctx.closePath(); ctx.fill();

  crate(ctx, 300, 486, 116, 78, !state.flags.fishTaken);
  crate(ctx, 262, 492, 74, 52, false);
  // barrels + rope coil by the boat
  barrel(ctx, 788, 492, 0.82);
  rowboat(ctx, 878, 430, 0.92, t);
  // mooring posts
  for (const px of [468, 806, 968]) {
    ctx.fillStyle = "#33241a";
    ctx.fillRect(px, 428, 13, 62);
    ctx.fillStyle = "rgba(255,220,170,.25)";
    ctx.fillRect(px, 428, 13, 5);
  }
  // string of harbour bulbs from the lamp post to the cottage eave
  stringLights(ctx, 604, 276, 688, 368, t);
}

export function paintDock(ctx, t) {
  skyGradient(ctx, [[0, "#0d1233"], [0.55, "#1d2a5e"], [0.82, "#37507e"], [1, "#4a6a96"]], 380);
  stars(ctx, 210, 2202, t, 320, 1);
  moon(ctx, 1120, 82, 34);
  ridge(ctx, 330, 40, "#1a2150", 7171);
  sea(ctx, 342, t, ["#1d4066", "#0d2242"], 1120);
  paintShip(ctx, 520 + Math.sin(t * 0.06) * 8, 338, 0.42, "#10162f", true, t);
  // lighthouse far right, dark until lit
  ctx.fillStyle = "#1a1c40";
  ctx.beginPath();
  ctx.moveTo(1150, 512); ctx.lineTo(1186, 398); ctx.lineTo(1280, 398); ctx.lineTo(1280, 512);
  ctx.closePath(); ctx.fill();
  lighthouseTower(ctx, 1236, 410, 170, 44, 29, state.flags.lampLit, t);

  dockPlanks(ctx, 442, "#3e2c1e");
  // oil barrel with a brass tap
  barrel(ctx, 214, 492, 1.28, true);
  barrel(ctx, 128, 498, 0.95);
  crate(ctx, 292, 496, 92, 62, false);
  // tide bell on its post
  ctx.fillStyle = "#33241a";
  ctx.fillRect(416, 300, 12, 158);
  ctx.fillRect(392, 292, 64, 11);
  ctx.strokeStyle = "#8a7a52"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(424, 303); ctx.lineTo(424, 318); ctx.stroke();
  const swing = Math.sin(t * 1.8) * (state.flags.bellRung ? 0.16 : 0.05);
  ctx.save();
  ctx.translate(424, 318); ctx.rotate(swing);
  const bellGrad = ctx.createLinearGradient(-24, 0, 24, 0);
  bellGrad.addColorStop(0, "#a87f2e"); bellGrad.addColorStop(0.5, "#f0c96a"); bellGrad.addColorStop(1, "#8e6a24");
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-22, 22, -26, 44);
  ctx.lineTo(26, 44); ctx.quadraticCurveTo(22, 22, 9, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-29, 44, 58, 8);
  ctx.fillStyle = "#6e5218";
  ctx.beginPath(); ctx.arc(0, 58, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  glow(ctx, 424, 348, 54, "255,205,110", 0.28);
  // sleeping gulls on posts
  for (const [gx, gy, flip] of [[762, 414, 1], [826, 424, -1], [884, 410, 1]]) {
    ctx.fillStyle = "#33241a";
    ctx.fillRect(gx - 6, gy + 16, 12, 66);
    gull(ctx, gx, gy, flip, t);
  }
  rowboat(ctx, 1044, 438, 1.05, t, "#6e4a6e");
  stringLights(ctx, 424, 296, 762, 398, t);
  // crates + net
  crate(ctx, 656, 498, 78, 54, false);
  ctx.strokeStyle = "rgba(200,214,235,.4)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(660 + i * 16, 446);
    ctx.quadraticCurveTo(668 + i * 16, 476, 660 + i * 16, 496);
    ctx.stroke();
  }
}

export function paintDawn(ctx, t) {
  skyGradient(ctx, [[0, "#3a4a8e"], [0.38, "#7a6aa8"], [0.62, "#e88a6a"], [0.8, "#ffb84d"], [1, "#ffe0a3"]], 380);
  stars(ctx, 40, 3303, t, 150, 0.35);
  // rising sun + rays
  const sunX = 715, sunY = 348;
  glow(ctx, sunX, sunY, 260, "255,190,90", 0.85);
  ctx.fillStyle = "#fff0c2";
  ctx.beginPath(); ctx.arc(sunX, sunY, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  ridge(ctx, 336, 34, "#4a4470", 8181);
  sea(ctx, 352, t, ["#7a6a96", "#3d4a7e"], sunX);
  // the mail ship, safe, sails full of morning
  paintShip(ctx, 322 + Math.sin(t * 0.1) * 5, 372, 0.95, "#2c2a52", false, t, true);
  // lighthouse on its point, beam fading into day
  ctx.fillStyle = "#3a3660";
  ctx.beginPath();
  ctx.moveTo(930, 512); ctx.lineTo(978, 392); ctx.lineTo(1030, 366);
  ctx.lineTo(1160, 366); ctx.lineTo(1226, 420); ctx.lineTo(1280, 452); ctx.lineTo(1280, 512);
  ctx.closePath(); ctx.fill();
  lighthouseTower(ctx, 1098, 386, 118, 62, 40, true, t);
  cottage(ctx, 36, 442, 104, 96, "#5e4a6e", "#3a2c50", false, 11);
  cottage(ctx, 148, 448, 88, 76, "#6e5460", "#46324a", false, 22);
  dockPlanks(ctx, 446, "#5e4230");
  crate(ctx, 300, 486, 116, 78, false);
  rowboat(ctx, 878, 430, 0.92, t, "#8a5a3a");
  // morning birds
  ctx.strokeStyle = "rgba(44,42,82,.8)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  const rnd = seeded(999);
  for (let i = 0; i < 9; i++) {
    const bx = 120 + rnd() * 900 + Math.sin(t * 0.4 + i) * 14;
    const by = 70 + rnd() * 130 + Math.sin(t * 2 + i * 2) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // harbour lamp, pale now that the sun does its job
  ctx.fillStyle = "#2c2a52";
  ctx.fillRect(572, 300, 9, 156);
  ctx.beginPath();
  ctx.moveTo(576, 300); ctx.quadraticCurveTo(576, 272, 600, 268); ctx.lineWidth = 7;
  ctx.strokeStyle = "#2c2a52"; ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.beginPath(); ctx.arc(604, 282, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c2a52";
  ctx.beginPath();
  ctx.moveTo(588, 272); ctx.lineTo(604, 256); ctx.lineTo(620, 272); ctx.closePath(); ctx.fill();
  stringLights(ctx, 604, 276, 688, 368, t, 0.3);
}

// A two-masted mail ship; `sailsUp` for the dawn triumph.
export function paintShip(ctx, x, y, scale, hullColour, lampOn, t, sailsUp = false) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.9 + x) * 2.4 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-120, 0); ctx.lineTo(128, 0); ctx.lineTo(96, 30); ctx.lineTo(-88, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-128, -14, 34, 16); // stern castle
  ctx.fillRect(104, -10, 26, 12);
  ctx.strokeStyle = hullColour;
  ctx.lineWidth = 5;
  for (const mx of [-52, 42]) {
    ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, -128); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(mx - 42, -104); ctx.lineTo(mx + 42, -104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx - 34, -72); ctx.lineTo(mx + 34, -72); ctx.stroke();
    ctx.lineWidth = 5;
  }
  if (sailsUp) {
    ctx.fillStyle = "#fdf3da";
    for (const mx of [-52, 42]) {
      // upper sail, bellied by the morning wind
      ctx.beginPath();
      ctx.moveTo(mx - 40, -102); ctx.lineTo(mx + 40, -102);
      ctx.quadraticCurveTo(mx + 44, -84, mx + 30, -70);
      ctx.quadraticCurveTo(mx, -62, mx - 30, -70);
      ctx.quadraticCurveTo(mx - 44, -84, mx - 40, -102);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f2dfba";
      ctx.beginPath();
      ctx.moveTo(mx - 32, -66); ctx.lineTo(mx + 32, -66);
      ctx.quadraticCurveTo(mx + 36, -48, mx + 24, -34);
      ctx.quadraticCurveTo(mx, -27, mx - 24, -34);
      ctx.quadraticCurveTo(mx - 36, -48, mx - 32, -66);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(160,120,70,.5)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(mx - 38, -88); ctx.quadraticCurveTo(mx, -80, mx + 38, -88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx - 30, -50); ctx.quadraticCurveTo(mx, -43, mx + 30, -50); ctx.stroke();
      ctx.fillStyle = "#fdf3da";
    }
    ctx.fillStyle = "#b03a3a"; // pennant
    ctx.beginPath();
    ctx.moveTo(42, -128); ctx.lineTo(74, -120); ctx.lineTo(42, -112);
    ctx.closePath(); ctx.fill();
  }
  if (lampOn) {
    glow(ctx, 116, -16, 30, "255,205,110", 0.8);
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(116, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "#ffca7a";
      ctx.fillRect(-78 + i * 34, 8, 9, 8);
    }
  }
  ctx.restore();
}

function barrel(ctx, cx, baseY, scale, withTap = false) {
  const w = 62 * scale, h = 92 * scale;
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, "#5d3f22"); g.addColorStop(0.5, "#8a5f36"); g.addColorStop(1, "#4a3018");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.quadraticCurveTo(cx - w * 0.62, baseY - h / 2, cx - w / 2, baseY - h);
  ctx.lineTo(cx + w / 2, baseY - h);
  ctx.quadraticCurveTo(cx + w * 0.62, baseY - h / 2, cx + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a87a48";
  ctx.beginPath(); ctx.ellipse(cx, baseY - h, w / 2, 8 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2c2c3c";
  ctx.lineWidth = 4.5 * scale;
  for (const f of [0.18, 0.52, 0.86]) {
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h * f, w * (0.54 - Math.abs(f - 0.52) * 0.1), 7 * scale, 0, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
  if (withTap) {
    ctx.fillStyle = "#e8b34d";
    ctx.fillRect(cx + w * 0.34, baseY - h * 0.34, 20 * scale, 8 * scale);
    ctx.fillRect(cx + w * 0.34 + 14 * scale, baseY - h * 0.34, 7 * scale, 16 * scale);
    ctx.beginPath(); ctx.arc(cx + w * 0.34 + 4 * scale, baseY - h * 0.42, 7 * scale, 0, Math.PI * 2); ctx.fill();
    // painted label
    ctx.fillStyle = "#f2e8cf";
    ctx.fillRect(cx - 27 * scale, baseY - h * 0.72, 54 * scale, 26 * scale);
    ctx.fillStyle = "#7a2d2d";
    ctx.font = `700 ${10.5 * scale}px Verdana, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("LAMP OIL", cx, baseY - h * 0.72 + 17 * scale);
    ctx.textAlign = "left";
  }
}

function gull(ctx, x, y, flip, t) {
  const breathe = Math.sin(t * 2.1 + x) * 1.4;
  ctx.save();
  ctx.translate(x, y + breathe);
  ctx.scale(flip, 1);
  ctx.fillStyle = "#e8ecf4";
  ctx.beginPath(); ctx.ellipse(0, 0, 27, 16, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b9c2d4";
  ctx.beginPath(); ctx.ellipse(-6, -3, 20, 11, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8ecf4";
  ctx.beginPath(); ctx.arc(22, -12, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f59a23"; // beak tucked toward wing
  ctx.beginPath();
  ctx.moveTo(31, -12); ctx.lineTo(44, -8); ctx.lineTo(31, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5a6478";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(24, -14, 3.6, 0.2, Math.PI - 0.3); ctx.stroke(); // closed eye
  ctx.restore();
}

function stringLights(ctx, x0, y0, x1, y1, t, strength = 1) {
  ctx.strokeStyle = "rgba(16,18,40,.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 44, x1, y1);
  ctx.stroke();
  const colours = ["255,196,92", "255,138,138", "155,231,196", "150,190,255"];
  for (let i = 1; i < 8; i++) {
    const f = i / 8;
    const bx = (1 - f) * (1 - f) * x0 + 2 * (1 - f) * f * ((x0 + x1) / 2) + f * f * x1;
    const by = (1 - f) * (1 - f) * y0 + 2 * (1 - f) * f * (Math.max(y0, y1) + 44) + f * f * y1;
    const flicker = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.9);
    glow(ctx, bx, by + 7, 24, colours[i % 4], 0.5 * flicker * strength);
    ctx.fillStyle = `rgba(${colours[i % 4]},1)`;
    ctx.beginPath(); ctx.arc(bx, by + 7, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(16,18,40,.8)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 4); ctx.stroke();
  }
}
