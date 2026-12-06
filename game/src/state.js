// state.js — the whole story in one object: where Elias is, what he
// carries, and what Miso remembers. Puzzles read and write only this.

export const state = {
  scene: "harbor",          // harbor | lighthouse | dock | dawn
  verb: "use",              // look | use | talk
  selectedItem: null,       // inventory id armed for the next hotspot click
  inventory: ["matchbox", "watch"],
  keeper: { x: 430, y: 470, face: 1, targetX: null, walkPhase: 0, pending: null },
  cat: { x: 742, y: 474, face: -1, mood: "sit" },
  flags: {
    fishTaken: false,       // silver fish lifted from the crate
    catFed: false,          // Miso remembers a kindness (and a fish)
    catPet: 0,              // how often Elias has been forgiven
    keyFound: false,        // brass key shown by a grateful cat
    doorOpen: false,        // lighthouse door unlocked
    oilCanTaken: false,
    oilFilled: false,       // can filled at the dock barrel
    oilPoured: false,       // reservoir filled in the lamp room
    lampLit: false,
    shipSaved: false,
    logRead: false,
    bellRung: 0,
    gullsStartled: 0,
  },
  talkCount: { cat: 0, keeper: 0 },
  startedAt: Date.now(),
  finishedIn: null,
};

export function has(item) {
  return state.inventory.includes(item);
}

export function give(item) {
  if (!has(item)) state.inventory.push(item);
}

export function take(item) {
  state.inventory = state.inventory.filter((id) => id !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

// The one-line objective in the masthead, always the next story beat.
export function objectiveText() {
  const f = state.flags;
  if (f.shipSaved) return "Dawn. The mail ship is safe — and Miso is owed a second fish.";
  if (f.lampLit) return "The beam is turning. Watch her come safely past the reef.";
  if (f.oilPoured) return "Oil in the reservoir. Strike a match and light the lamp.";
  if (f.oilFilled) return "Carry the full oil can up to the lamp room.";
  if (f.oilCanTaken) return "Fill the oil can at the barrel on the dock.";
  if (f.doorOpen) return "Inside at last. Check the lamp — and the keeper's logbook.";
  if (f.keyFound) return "Unlock the lighthouse door with the brass key.";
  if (f.catFed) return "Miso remembers. Follow where her gratitude points.";
  if (has("fish")) return "A silver fish. Someone small and whiskered is watching it.";
  if (f.fishTaken) return "The fish is spent; the key should be yours. The lighthouse door waits.";
  return "Light the lamp before the mail ship reaches the reef.";
}

export function resetStory() {
  state.scene = "harbor";
  state.verb = "use";
  state.selectedItem = null;
  state.inventory = ["matchbox", "watch"];
  state.keeper = { x: 430, y: 470, face: 1, targetX: null, walkPhase: 0, pending: null };
  state.cat = { x: 742, y: 474, face: -1, mood: "sit" };
  for (const key of Object.keys(state.flags)) {
    state.flags[key] = typeof state.flags[key] === "number" ? 0 : false;
  }
  state.talkCount = { cat: 0, keeper: 0 };
  state.startedAt = Date.now();
  state.finishedIn = null;
}
