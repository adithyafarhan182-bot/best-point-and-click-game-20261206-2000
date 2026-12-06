// hotspots.js — everything in a scene that answers back. Each hotspot
// wears a small glowing label in the painting itself, so a still frame
// already shows what can be used; hovering lifts it and names the verb.

import { state } from "./state.js";
import { roundedRect } from "./paint.js";

// walkTo: where Elias stands to act. labelAt: where the pill floats.
export const HOTSPOTS = {
  harbor: [
    { id: "notice", name: "Notice Board", icon: "✉", x: 118, y: 300, w: 128, h: 150, walkTo: 215, labelAt: [182, 286] },
    { id: "crate", name: "Fish Crate", icon: "🐟", x: 292, y: 402, w: 132, h: 84, walkTo: 368, labelAt: [358, 392] },
    { id: "cat", name: "Miso the Cat", icon: "🐾", x: 688, y: 392, w: 118, h: 92, walkTo: 648, labelAt: [706, 378] },
    { id: "boat", name: "Rowboat to Dock", icon: "⚓", x: 806, y: 386, w: 150, h: 78, walkTo: 858, labelAt: [908, 372] },
    { id: "door", name: "Lighthouse Door", icon: "🔑", x: 1046, y: 318, w: 104, h: 168, walkTo: 1018, labelAt: [1098, 304] },
    { id: "lampPost", name: "Harbour Lamp", icon: "✦", x: 540, y: 238, w: 74, h: 210, walkTo: 520, labelAt: [577, 226] },
  ],
  lighthouse: [
    { id: "logbook", name: "Keeper's Logbook", icon: "📖", x: 128, y: 330, w: 170, h: 110, walkTo: 300, labelAt: [213, 318] },
    { id: "shelf", name: "Oil Can Shelf", icon: "🛢", x: 330, y: 238, w: 130, h: 104, walkTo: 408, labelAt: [395, 226] },
    { id: "lamp", name: "Great Lamp", icon: "✦", x: 552, y: 128, w: 196, h: 238, walkTo: 650, labelAt: [650, 112] },
    { id: "window", name: "Arched Window", icon: "☾", x: 856, y: 128, w: 170, h: 216, walkTo: 918, labelAt: [941, 112] },
    { id: "catIn", name: "Miso the Cat", icon: "🐾", x: 1006, y: 396, w: 118, h: 90, walkTo: 972, labelAt: [1065, 384] },
    { id: "exitDoor", name: "Door to Harbour", icon: "➜", x: 1146, y: 300, w: 104, h: 186, walkTo: 1118, labelAt: [1198, 286] },
  ],
  dock: [
    { id: "barrel", name: "Lamp-Oil Barrel", icon: "🛢", x: 150, y: 336, w: 128, h: 140, walkTo: 300, labelAt: [214, 322] },
    { id: "bell", name: "Tide Bell", icon: "🔔", x: 372, y: 236, w: 104, h: 190, walkTo: 452, labelAt: [424, 222] },
    { id: "catDock", name: "Miso the Cat", icon: "🐾", x: 560, y: 392, w: 118, h: 92, walkTo: 532, labelAt: [619, 380] },
    { id: "gulls", name: "Sleeping Gulls", icon: "🕊", x: 736, y: 330, w: 150, h: 92, walkTo: 786, labelAt: [811, 318] },
    { id: "boatBack", name: "Rowboat to Harbour", icon: "⚓", x: 952, y: 378, w: 190, h: 92, walkTo: 1006, labelAt: [1047, 364] },
  ],
  dawn: [
    { id: "ship", name: "Mail Ship", icon: "⛵", x: 196, y: 252, w: 252, h: 150, walkTo: 420, labelAt: [322, 238] },
    { id: "catDawn", name: "Miso the Cat", icon: "🐾", x: 560, y: 392, w: 118, h: 92, walkTo: 532, labelAt: [619, 380] },
    { id: "lighthouseDawn", name: "The Lighthouse", icon: "✦", x: 1004, y: 84, w: 190, h: 330, walkTo: 962, labelAt: [1099, 72] },
    { id: "sun", name: "Sunrise", icon: "☀", x: 620, y: 120, w: 190, h: 150, walkTo: 700, labelAt: [715, 106] },
    { id: "again", name: "Play Again", icon: "↺", x: 96, y: 404, w: 150, h: 70, walkTo: 260, labelAt: [171, 392] },
  ],
};

export function sceneHotspots() {
  return HOTSPOTS[state.scene] ?? [];
}

export function hotspotAt(px, py) {
  // Later entries paint on top, so test them first.
  const list = sceneHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

// The glowing pill + ring that makes a hotspot read as usable in a still.
export function drawHotspotLabels(ctx, hoveredId, t, focusedId = null) {
  for (const h of sceneHotspots()) {
    const [lx, ly] = h.labelAt;
    const active = h.id === hoveredId || h.id === focusedId;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + lx * 0.02);
    // ring at the hotspot's feet
    ctx.strokeStyle = active
      ? "rgba(255,214,130,.9)"
      : `rgba(255,196,110,${0.26 + pulse * 0.22})`;
    ctx.lineWidth = active ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h - 4, Math.min(h.w * 0.34, 44), 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // label pill
    const text = `${h.icon} ${h.name}`;
    ctx.font = `700 ${active ? 16.5 : 15}px Verdana, Geneva, sans-serif`;
    const tw = ctx.measureText(text).width;
    const pw = tw + 22, ph = active ? 30 : 27;
    const px = Math.max(6, Math.min(1280 - pw - 6, lx - pw / 2));
    const py = ly - ph / 2 + (active ? -3 : Math.sin(t * 2 + lx) * 1.6);
    ctx.fillStyle = active ? "rgba(74,44,8,.94)" : "rgba(10,13,32,.84)";
    roundedRect(ctx, px, py, pw, ph, ph / 2);
    ctx.fill();
    ctx.strokeStyle = active ? "#ffd98a" : `rgba(255,184,77,${0.65 + pulse * 0.35})`;
    ctx.lineWidth = active ? 2.4 : 1.6;
    ctx.stroke();
    ctx.fillStyle = active ? "#fff6dd" : "#ffe9b8";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, px + pw / 2, py + ph / 2 + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
