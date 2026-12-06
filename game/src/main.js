// main.js — boot, the render loop, walking, and every click. Elias walks
// to what you clicked and then acts, so using things always answers at
// once: a label, a cursor that names the verb, feet that move.

import { state, objectiveText, resetStory, give } from "./state.js";
import { paintHarbor, paintDock, paintDawn } from "./scene-harbor.js";
import { paintLighthouseRoom } from "./scene-lighthouse.js";
import { drawKeeper, drawCat } from "./character.js";
import { sceneHotspots, hotspotAt, drawHotspotLabels } from "./hotspots.js";
import { say, finishLine, clearChoices, setInstantDialogue } from "./dialogue.js";
import { renderInventory, ITEMS } from "./inventory.js";
import { actOnHotspot, lookAtItem, hintLine } from "./puzzles.js";
import { sfx, setSoundEnabled, soundEnabled } from "./audio.js";
import { vignette } from "./paint.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const cursorLabel = document.getElementById("cursor-label");
const sceneNameEl = document.getElementById("scene-name");

const SCENE_NAMES = {
  harbor: "Lantern Cove — dusk",
  lighthouse: "The Lamp Room",
  dock: "The Dock — starlight",
  dawn: "Lantern Cove — dawn",
};
// Where Elias and Miso stand when a scene opens.
const SCENE_STANDS = {
  harbor: { keeperX: 430, catX: 742 },
  lighthouse: { keeperX: 500, catX: 1065 },
  dock: { keeperX: 478, catX: 619 },
  dawn: { keeperX: 478, catX: 619 },
};

let hovered = null;
let focusedId = null;
let frozenTime = null; // staged screenshots hold one painted instant
let lastStepAt = 0;

const api = {
  refresh,
  goto(scene) {
    state.scene = scene;
    const stands = SCENE_STANDS[scene];
    state.keeper.x = stands.keeperX;
    state.keeper.targetX = null;
    state.keeper.pending = null;
    state.cat.x = stands.catX;
    state.cat.face = scene === "harbor" ? -1 : -1;
    state.cat.mood = scene === "dawn" ? "sleep" : state.flags.catFed ? "proud" : "sit";
    hovered = null;
    focusedId = null;
    refresh();
  },
  win() {
    state.flags.shipSaved = true;
    state.finishedIn = Math.round((Date.now() - state.startedAt) / 1000);
    api.goto("dawn");
    sfx.dawn();
    const mins = Math.floor(state.finishedIn / 60);
    const secs = state.finishedIn % 60;
    say("narrator", `Dawn. The mail ship is safe past the reef, the beam still turning over a gold harbour. You kept the light — in ${mins > 0 ? `${mins}m ` : ""}${secs}s, with one fish and one very smug cat.`);
    refresh();
  },
  restart() {
    resetStory();
    api.goto("harbor");
    say("elias", "Dusk again. Lamp cold, ship coming, cat sitting on something important. Right — fish first.");
    refresh();
  },
};

function refresh() {
  document.getElementById("objective-text").textContent = objectiveText();
  sceneNameEl.textContent = SCENE_NAMES[state.scene];
  for (const button of document.querySelectorAll(".verb")) {
    button.classList.toggle("active", button.dataset.verb === state.verb);
  }
  renderInventory(pickItem);
}

function pickItem(item) {
  if (state.selectedItem === item) {
    state.selectedItem = null;
    lookAtItem(item);
  } else {
    state.selectedItem = item;
    sfx.pick();
    say("elias", `${ITEMS[item].name}, ready. Now — where does it belong?`);
  }
  refresh();
}

function setVerb(verb) {
  state.verb = verb;
  refresh();
}

// Walk first, act on arrival: the verb is never swallowed by distance.
function walkThen(x, action) {
  const keeper = state.keeper;
  keeper.targetX = Math.max(80, Math.min(1200, x));
  keeper.face = keeper.targetX >= keeper.x ? 1 : -1;
  keeper.pending = action;
  if (Math.abs(keeper.targetX - keeper.x) < 14) arrive();
}

function arrive() {
  const keeper = state.keeper;
  keeper.targetX = null;
  const action = keeper.pending;
  keeper.pending = null;
  if (action) action();
}

function clickHotspot(hotspot) {
  const verb = state.verb;
  const item = state.selectedItem;
  clearChoices();
  walkThen(hotspot.walkTo, () => {
    state.keeper.face = hotspot.x + hotspot.w / 2 >= state.keeper.x ? 1 : -1;
    state.selectedItem = null;
    actOnHotspot(hotspot, verb, item, api);
    refresh();
  });
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function verbPhrase(hotspot) {
  const verb = { look: "Look at", use: "Use", talk: "Talk to" }[state.verb];
  if (state.selectedItem) return `Use ${ITEMS[state.selectedItem].name} on ${hotspot.name}`;
  return `${verb} ${hotspot.name}`;
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(event);
  hovered = hotspotAt(point.x, point.y);
  canvas.classList.toggle("hotspot-hover", Boolean(hovered));
  cursorLabel.textContent = hovered ? verbPhrase(hovered) : "Walk here";
  cursorLabel.style.left = `${(point.x / canvas.width) * 100}%`;
  cursorLabel.style.top = `${(point.y / canvas.height) * 100}%`;
  cursorLabel.classList.add("show");
});
canvas.addEventListener("mouseleave", () => {
  hovered = null;
  cursorLabel.classList.remove("show");
});

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(event);
  const hotspot = hotspotAt(point.x, point.y);
  if (hotspot) {
    clickHotspot(hotspot);
  } else {
    clearChoices();
    state.selectedItem = null;
    refresh();
    walkThen(point.x, null);
  }
});

document.getElementById("dialogue").addEventListener("click", finishLine);
for (const button of document.querySelectorAll(".verb")) {
  button.addEventListener("click", () => setVerb(button.dataset.verb));
}
document.getElementById("hint").addEventListener("click", () => {
  say("elias", hintLine());
});
const soundButton = document.getElementById("sound-toggle");
soundButton.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled());
  soundButton.setAttribute("aria-pressed", String(soundEnabled()));
  soundButton.textContent = soundEnabled() ? "♪ Sound" : "♪ Muted";
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "1") setVerb("look");
  else if (key === "2") setVerb("use");
  else if (key === "3") setVerb("talk");
  else if (key === "h") say("elias", hintLine());
  else if (key === "m") soundButton.click();
  else if (key === "escape") { state.selectedItem = null; refresh(); }
  else if (key === "a" || key === "arrowleft") nudgeKeeper(-46);
  else if (key === "d" || key === "arrowright") nudgeKeeper(46);
  else if (key === "tab") {
    event.preventDefault();
    const list = sceneHotspots();
    const index = list.findIndex((h) => h.id === focusedId);
    const next = list[(index + 1) % list.length];
    focusedId = next.id;
    cursorLabel.textContent = verbPhrase(next);
    cursorLabel.style.left = `${(next.labelAt[0] / canvas.width) * 100}%`;
    cursorLabel.style.top = `${(next.labelAt[1] / canvas.height) * 100}%`;
    cursorLabel.classList.add("show");
  } else if (key === "enter" && focusedId) {
    const hotspot = sceneHotspots().find((h) => h.id === focusedId);
    if (hotspot) clickHotspot(hotspot);
  }
});

function nudgeKeeper(dx) {
  const keeper = state.keeper;
  keeper.pending = null;
  keeper.targetX = Math.max(80, Math.min(1200, keeper.x + dx));
  keeper.face = dx >= 0 ? 1 : -1;
}

// ---- the painted frame ----
function paint(t) {
  if (state.scene === "harbor") paintHarbor(ctx, t);
  else if (state.scene === "dock") paintDock(ctx, t);
  else if (state.scene === "dawn") paintDawn(ctx, t);
  else paintLighthouseRoom(ctx, t);

  const keeper = state.keeper;
  const walking = keeper.targetX !== null && Math.abs(keeper.targetX - keeper.x) > 2;
  drawCat(ctx, state.cat.x, 476, state.cat.face, state.cat.mood, t, 1.06);
  drawKeeper(ctx, keeper.x, 474, keeper.face, walking ? keeper.walkPhase : 0, t, 1.0);
  vignette(ctx);
  drawHotspotLabels(ctx, hovered?.id ?? null, t, focusedId);
}

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  const keeper = state.keeper;
  if (keeper.targetX !== null) {
    const dx = keeper.targetX - keeper.x;
    const step = 265 * dt;
    if (Math.abs(dx) <= step) {
      keeper.x = keeper.targetX;
      arrive();
    } else {
      keeper.x += Math.sign(dx) * step;
      keeper.walkPhase += dt * 11;
      if (now - lastStepAt > 270) {
        lastStepAt = now;
        sfx.step();
      }
    }
  }
  paint(frozenTime ?? now / 1000);
  requestAnimationFrame(frame);
}

// ---- staged screenshots: ?shot=1..4 arranges a true story moment ----
// Same code, same painting; only the state is set, as a player left it.
function stageShot(shot) {
  frozenTime = 14.25;
  setInstantDialogue(true);
  const flags = state.flags;
  if (shot === 1) {
    state.scene = "harbor";
    state.keeper.x = 452;
    state.keeper.face = 1;
    state.cat.x = 742;
    hovered = sceneHotspots().find((h) => h.id === "door");
    placeCursorLabel(1098, 252, "Use Lighthouse Door");
    say("elias", "The lamp is cold, the mail ship is coming, and Miso is sitting on my key. Fish first, heroics second.");
  } else if (shot === 2) {
    flags.catFed = true; flags.keyFound = true; flags.doorOpen = true;
    flags.fishTaken = true; flags.oilCanTaken = true; flags.logRead = true;
    state.inventory = ["matchbox", "brassKey", "oilCan"];
    state.scene = "lighthouse";
    state.keeper.x = 516;
    state.keeper.face = 1;
    state.cat.x = 1065;
    state.cat.mood = "proud";
    hovered = sceneHotspots().find((h) => h.id === "lamp");
    placeCursorLabel(824, 336, "Use Oil Can on Great Lamp");
    say("narrator", "The logbook is clear: reservoir dry, spare oil in the dock barrel. The great lens waits, cold and patient.");
  } else if (shot === 3) {
    flags.fishTaken = true;
    state.inventory = ["matchbox", "watch", "fish"];
    state.selectedItem = "fish";
    state.scene = "dock";
    state.keeper.x = 470;
    state.keeper.face = 1;
    state.cat.x = 619;
    state.cat.face = -1;
    state.cat.mood = "sit";
    hovered = sceneHotspots().find((h) => h.id === "catDock");
    placeCursorLabel(619, 302, "Use Silver Fish on Miso the Cat");
    say("miso", "Mrrrow. You want the key, I want that fish. Even you can do this arithmetic, keeper.", [
      { label: "“Where exactly is my key?”", run: () => {} },
      { label: "Give Miso the fish", run: () => {} },
      { label: "Pet Miso", run: () => {} },
    ]);
  } else if (shot === 4) {
    flags.catFed = true; flags.keyFound = true; flags.doorOpen = true;
    flags.fishTaken = true; flags.oilCanTaken = true; flags.oilFilled = true;
    flags.oilPoured = true; flags.lampLit = true; flags.shipSaved = true;
    state.inventory = ["matchbox", "watch", "brassKey"];
    state.scene = "dawn";
    state.keeper.x = 478;
    state.keeper.face = 1;
    state.cat.x = 619;
    state.cat.mood = "sleep";
    hovered = sceneHotspots().find((h) => h.id === "ship");
    placeCursorLabel(322, 196, "Look at Mail Ship");
    state.verb = "look";
    say("narrator", "Dawn. The mail ship is safe past the reef, the beam still turning over a gold harbour. Miso, hero of the cove, is asleep.");
  }
  refresh();
  paint(frozenTime);
}

function placeCursorLabel(x, y, text) {
  cursorLabel.textContent = text;
  cursorLabel.style.left = `${(x / canvas.width) * 100}%`;
  cursorLabel.style.top = `${(y / canvas.height) * 100}%`;
  cursorLabel.classList.add("show");
}

const shotParam = new URLSearchParams(location.search).get("shot");
refresh();
if (shotParam) stageShot(Number(shotParam));
requestAnimationFrame(frame);
