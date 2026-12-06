// inventory.js — the strip along the bottom: every object Elias carries,
// drawn as a small painted icon with its name underneath. Clicking an
// object arms it; the next hotspot click uses it there.

import { state } from "./state.js";

const ICONS = {
  matchbox: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <rect x="4" y="12" width="38" height="17" rx="3" fill="#b03a3a"/>
      <rect x="4" y="12" width="38" height="6" rx="3" fill="#d15454"/>
      <circle cx="23" cy="23" r="5.5" fill="#ffe9b8"/>
      <path d="M23 19c2.4 2.6 2.4 5.4 0 8-2.4-2.6-2.4-5.4 0-8z" fill="#f59a23"/>
      <path d="M12 12l3-8M20 12l1-9M28 12l-1-9M35 12l-3-8" stroke="#e8c98f" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="15" cy="3.6" r="2.2" fill="#7a2d2d"/><circle cx="21" cy="2.8" r="2.2" fill="#7a2d2d"/>
      <circle cx="27" cy="2.8" r="2.2" fill="#7a2d2d"/><circle cx="32" cy="3.6" r="2.2" fill="#7a2d2d"/>
    </svg>`,
  watch: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <path d="M23 2v5" stroke="#c9a44d" stroke-width="3"/>
      <circle cx="23" cy="5" r="3.4" fill="none" stroke="#c9a44d" stroke-width="2.4"/>
      <circle cx="23" cy="20" r="12.5" fill="#e8b34d"/>
      <circle cx="23" cy="20" r="10" fill="#fdf6e3"/>
      <path d="M23 20V13M23 20l5 3" stroke="#26304f" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="23" cy="20" r="1.8" fill="#b03a3a"/>
      <path d="M23 11.5v2M23 26.5v2M14.5 20h2M29.5 20h2" stroke="#8e7a3a" stroke-width="1.8"/>
    </svg>`,
  fish: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <path d="M4 17c7-8 17-11 26-8l9-6-2 14 2 14-9-6c-9 3-19 0-26-8z" fill="#a9c2dc"/>
      <path d="M4 17c7 4 16 6 25 4" fill="none" stroke="#6f8fb4" stroke-width="2"/>
      <path d="M16 10c3 4 3 10 0 14M24 9c3 5 3 11 0 16" fill="none" stroke="#7d9cbd" stroke-width="2"/>
      <circle cx="11" cy="15" r="2.2" fill="#16203c"/>
      <circle cx="13.5" cy="11" r="1.6" fill="#e8f2ff" opacity=".85"/>
      <circle cx="19" cy="8.5" r="1.2" fill="#e8f2ff" opacity=".7"/>
    </svg>`,
  brassKey: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <circle cx="13" cy="17" r="8.5" fill="none" stroke="#e8b34d" stroke-width="4.5"/>
      <path d="M20 17h20" stroke="#e8b34d" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M33 17v8M40 17v11" stroke="#e8b34d" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="13" cy="17" r="2.4" fill="#ffe9b8"/>
    </svg>`,
  oilCan: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <path d="M14 30V15l7-6h8l7 6v15z" fill="#7d8aa8"/>
      <path d="M14 30V15l7-6v21z" fill="#93a3c2"/>
      <rect x="21" y="4" width="8" height="6" rx="2" fill="#4c568c"/>
      <path d="M36 17l7-5" stroke="#4c568c" stroke-width="4" stroke-linecap="round"/>
      <path d="M25 16c3 3.6 3 7 0 9.6-3-2.6-3-6 0-9.6z" fill="#ffb84d"/>
      <rect x="14" y="27" width="22" height="3" fill="#4c568c"/>
    </svg>`,
  oilCanFull: `
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <path d="M14 30V15l7-6h8l7 6v15z" fill="#7d8aa8"/>
      <path d="M14 30V15l7-6v21z" fill="#93a3c2"/>
      <rect x="21" y="4" width="8" height="6" rx="2" fill="#b97e26"/>
      <path d="M36 17l7-5" stroke="#4c568c" stroke-width="4" stroke-linecap="round"/>
      <path d="M25 14c4 4.8 4 9.4 0 12.8-4-3.4-4-8 0-12.8z" fill="#ffb84d"/>
      <circle cx="25" cy="22" r="2" fill="#fff3cf"/>
      <rect x="14" y="27" width="22" height="3" fill="#ffb84d"/>
    </svg>`,
};

export const ITEMS = {
  matchbox: { name: "Matchbox", look: "Twelve matches, dry as kindling. One of them is the whole plan." },
  watch: { name: "Pocket Watch", look: "Half past dusk. The mail ship rounds the reef in under an hour." },
  fish: { name: "Silver Fish", look: "Still shining. To a harbour cat, this is a signed treaty." },
  brassKey: { name: "Brass Key", look: "Warm from where Miso was sitting on it. The lighthouse key, at last." },
  oilCan: { name: "Oil Can", look: "Empty, and it rattles like a confession. The dock barrel will fix that." },
  oilCanFull: { name: "Full Oil Can", look: "Heavy with lamp oil. Careful on the stairs, old man." },
};

let onPick = () => {};

export function renderInventory(pickHandler) {
  if (pickHandler) onPick = pickHandler;
  const strip = document.getElementById("inventory");
  strip.replaceChildren();
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "slot" + (state.selectedItem === id ? " selected" : "");
    slot.setAttribute("role", "listitem");
    slot.title = state.selectedItem === id
      ? `${item.name} — armed; click a hotspot, or click again to look at it`
      : `${item.name} — click to use it on something`;
    slot.setAttribute("aria-pressed", String(state.selectedItem === id));
    slot.innerHTML = `${ICONS[id]}<span class="slot-name">${item.name}</span>`;
    slot.addEventListener("click", () => onPick(id));
    strip.appendChild(slot);
  }
  // Two dashed ghosts keep the strip reading as a strip, never a void.
  for (let i = state.inventory.length; i < 4; i++) {
    const ghost = document.createElement("div");
    ghost.className = "slot empty";
    ghost.setAttribute("aria-hidden", "true");
    strip.appendChild(ghost);
  }
}
