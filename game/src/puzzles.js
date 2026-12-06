// puzzles.js — the story's logic. Every solution comes from the tale,
// never from rubbing objects together: a hungry cat guards the key,
// the logbook names the oil, the dock barrel fills the can, and only
// then will the lamp take a match. Miso remembers every kindness.

import { state, has, give, take } from "./state.js";
import { say } from "./dialogue.js";
import { sfx } from "./audio.js";
import { ITEMS } from "./inventory.js";

const f = () => state.flags;

// api: { refresh(), goto(scene), win() } supplied by main.js
export function actOnHotspot(hotspot, verb, item, api) {
  const handler = HANDLERS[hotspot.id];
  if (!handler) {
    say("elias", "Nothing there but harbour air.");
    return;
  }
  handler(verb, item, api);
}

export function lookAtItem(item) {
  say("elias", ITEMS[item].look);
}

export function hintLine() {
  const flags = f();
  if (flags.shipSaved) return "She's safe, the sun is up, and Miso is asleep on your coat. That's the whole job, done well.";
  if (flags.lampLit) return "Nothing left but to watch her in. Click the ship, or just enjoy the beam.";
  if (flags.oilPoured) return "Reservoir full. Use the Great Lamp — or the matchbox on it — and strike.";
  if (flags.oilFilled) return "Back through the harbour, in the lighthouse door, and pour the can into the Great Lamp.";
  if (flags.oilCanTaken) return "The barrel on the dock is labelled LAMP OIL in letters even I can read. Use the can on it.";
  if (flags.doorOpen) return "Read the logbook, then look at the shelf. Keepers write things down for a reason.";
  if (flags.keyFound) return "Brass key, lighthouse door. Some marriages are made in heaven; this one was made by a cat.";
  if (flags.catFed) return "Miso kept her side of the treaty. The brass key and the lighthouse door are next.";
  if (has("fish")) return "Give the silver fish to Miso. Click the fish, then click the cat — or just Use the cat.";
  return "The fish crate by the cottages, then the cat. Every harbour negotiation starts with fish.";
}

const HANDLERS = {
  /* ---------------- harbour ---------------- */
  notice(verb) {
    if (verb === "talk") return say("elias", "“Dear notice board…” No. Forty years and I still won't talk to furniture.");
    say("narrator", "“MAIL SHIP DUE AT DARK. REEF UNLIT = REEF UNFORGIVING. — Harbourmaster.” Underneath, in pencil: “Miso owes the harbour one (1) key.”");
  },

  crate(verb, item, api) {
    if (verb === "look") {
      return say("elias", f().fishTaken
        ? "Empty now, bar the smell. The harbour will forgive me by morning."
        : "Today's catch, silver as coins. The top one is practically volunteering.");
    }
    if (verb === "talk") return say("elias", "“One fish, for a good cause.” The crate, wisely, does not argue.");
    if (item && item !== "fish") return refuseItem(item, "the fish crate");
    if (f().fishTaken) return say("elias", "One fish is a treaty. Two would be bribery, and Miso has standards.");
    f().fishTaken = true;
    give("fish");
    sfx.pick();
    say("elias", "One silver fish, still shining. Somewhere nearby, whiskers have just stood to attention.");
    api.refresh();
  },

  cat(verb, item, api) { catInteraction(verb, item, api, "harbor"); },
  catDock(verb, item, api) { catInteraction(verb, item, api, "dock"); },
  catIn(verb, item, api) { catInteraction(verb, item, api, "lighthouse"); },
  catDawn(verb, item, api) { catInteraction(verb, item, api, "dawn"); },

  boat(verb, item, api) {
    if (verb === "look") return say("elias", "The rowboat. She leaks a little, complains a lot, and has never once let me down. Like family.");
    if (verb === "talk") return say("elias", "“Short trip, old girl. The dock and back.” She creaks, which is boat for yes.");
    if (item) return refuseItem(item, "the rowboat");
    sfx.splash();
    say("narrator", "Elias rows the short dark water to the dock, lantern swinging, Miso riding the bow like a figurehead.");
    api.goto("dock");
  },

  door(verb, item, api) {
    if (verb === "look") {
      return say("elias", f().doorOpen
        ? "Open, and spilling lamplight. Home, of a vertical sort."
        : "Locked. The key is… wherever Miso decided keys live now.");
    }
    if (verb === "talk") return say("elias", "“Open up, it's me.” The door, which knows me, stays shut. Rude.");
    if (f().doorOpen) {
      sfx.door();
      say("narrator", "Up the worn steps, into the stone warmth of the tower.");
      return api.goto("lighthouse");
    }
    if (item === "brassKey" || (has("brassKey") && !item)) {
      f().doorOpen = true;
      sfx.unlock();
      say("elias", "The brass key turns like it never left. In we go — lamp first, tea later. Probably.");
      api.refresh();
      setTimeout(() => api.goto("lighthouse"), 650);
      return;
    }
    if (item) return refuseItem(item, "the locked door");
    sfx.deny();
    say("elias", "Locked fast. I need the brass key, and the brass key needs… a negotiation with a cat.");
  },

  lampPost(verb) {
    if (verb === "talk") return say("elias", "“Evening.” The harbour lamp hums back. We understand each other.");
    say("elias", "The harbour lamp does its best, but it's a candle at a wedding next to the great lens. The ship needs the real light.");
  },

  /* ---------------- lighthouse room ---------------- */
  logbook(verb, item, api) {
    if (verb === "talk") return say("elias", "“Dear logbook, today I lost a key to a cat.” Some entries write themselves.");
    if (item) return refuseItem(item, "the logbook");
    f().logRead = true;
    say("narrator", "Last entry, in Elias's hand: “Reservoir dry. Spare oil in the dock barrel — fill the can on the shelf. Ship due at dark. DO NOT let Miso sit on the key again.”");
    api.refresh();
  },

  shelf(verb, item, api) {
    if (verb === "look") {
      return say("elias", f().oilCanTaken
        ? "Jars, books, a ship in a bottle, and a biscuit tin Miso emptied in March."
        : "Jars, books, and the oil can — empty, patient, exactly where the logbook said.");
    }
    if (verb === "talk") return say("elias", "“One oil can, please.” The shelf provides. Shelves are good that way.");
    if (item) return refuseItem(item, "the shelf");
    if (f().oilCanTaken) return say("elias", "Nothing else up here will light a lamp, unless the biscuits have been hiding something.");
    f().oilCanTaken = true;
    give("oilCan");
    sfx.pick();
    say("elias", "Got the oil can. Empty as a politician's promise — the dock barrel will set it right.");
    api.refresh();
  },

  lamp(verb, item, api) {
    const flags = f();
    if (verb === "look") {
      if (flags.lampLit) return say("elias", "There she turns — two hundred candles' worth of “mind the reef.” Beautiful, every single night.");
      if (flags.oilPoured) return say("elias", "Oil in the reservoir, wick trimmed. All she wants now is a match and a steady hand.");
      return say("elias", "The great lens, cold and dark. The gauge says what I already know: no oil, no light, no ship home safe.");
    }
    if (verb === "talk") {
      return say("elias", flags.lampLit
        ? "“That's my girl.” Forty years, and she still makes the harbour hold its breath."
        : "“Come on, old girl. One more night.” She needs oil before she needs encouragement.");
    }
    if (flags.lampLit) return say("elias", "She's lit and turning. Touching her now would be showing off.");
    if (item === "oilCanFull" || (has("oilCanFull") && !item && !flags.oilPoured)) {
      take("oilCanFull");
      flags.oilPoured = true;
      sfx.pour();
      say("elias", "Slow and steady… there. Reservoir full, gauge smiling. Now — a match.");
      return api.refresh();
    }
    if (item === "oilCan") return say("elias", "That can is empty. Pouring air into the reservoir helps no one but the gulls.");
    if (item === "matchbox" || (!item && flags.oilPoured)) {
      if (!flags.oilPoured) {
        sfx.deny();
        return say("elias", "A match on a dry wick? I'd light nothing but my own eyebrows. Oil first.");
      }
      flags.lampLit = true;
      sfx.match();
      setTimeout(() => sfx.lamp(), 350);
      say("narrator", "The match flares. The wick catches. The great lens blooms into a turning sun — and out in the dark, a ship's horn answers, grateful and close.");
      api.refresh();
      setTimeout(() => api.win(), 2600);
      return;
    }
    if (item) return refuseItem(item, "the great lamp");
    say("elias", flags.oilPoured
      ? "Everything's ready but the flame. The matchbox, Elias. Pocket. Matches. Light."
      : "Cold iron and colder glass. She needs oil from the dock before anything else.");
  },

  window(verb) {
    if (verb === "talk") return say("elias", "“Hold on out there. We're working on it.” The ship's lamp blinks, or I imagine it does.");
    say("elias", f().lampLit
      ? "There she is, turning for the channel, safe inside the beam. That's the whole job, right there."
      : "The mail ship, feeling her way toward the reef with one small lamp. She needs ours, and soon.");
  },

  exitDoor(verb, item, api) {
    if (verb === "look") return say("elias", "The harbour below, the dock beyond. Everything I need is down there, including the oil.");
    if (verb === "talk") return say("elias", "“Mind the step.” I say it every time. The step has never once minded.");
    if (item) return refuseItem(item, "the door");
    sfx.door();
    say("narrator", "Down the tower steps and out into the salt-smelling dark.");
    api.goto("harbor");
  },

  /* ---------------- dock ---------------- */
  barrel(verb, item, api) {
    const flags = f();
    if (verb === "look") {
      return say("elias", flags.oilFilled
        ? "Lamp oil, the good stuff. The barrel could light this coast till spring."
        : "“LAMP OIL”, says the label, in letters a keeper can read at midnight. The tap even works.");
    }
    if (verb === "talk") return say("elias", "“One can of your finest.” The barrel gurgles. A vintage year.");
    if (item === "oilCan" || (has("oilCan") && !item)) {
      take("oilCan");
      give("oilCanFull");
      flags.oilFilled = true;
      sfx.pour();
      say("elias", "Glug… glug… glug. Full to the brim and heavy as a promise. Back to the lamp, carefully.");
      return api.refresh();
    }
    if (item === "oilCanFull" || flags.oilFilled) return say("elias", "The can's already full. Any more and I'd be wearing it.");
    if (item) return refuseItem(item, "the oil barrel");
    say("elias", "A barrel of lamp oil and nothing to carry it in. The can on the lighthouse shelf, Elias. Think.");
  },

  bell(verb, item, api) {
    if (verb === "look") return say("elias", "The tide bell. Rings itself when the water turns, and when keepers need cheering up.");
    if (verb === "talk") return say("elias", "“Evening, bell.” It says nothing, which for a bell is restraint.");
    if (item) return refuseItem(item, "the tide bell");
    f().bellRung += 1;
    sfx.bell();
    say("narrator", f().bellRung === 1
      ? "DONG. Somewhere out in the dark, the mail ship hears it and knows the cove is awake."
      : "DONG. Miso's ears rotate like little satellite dishes. The gulls file a complaint.");
    api.refresh();
  },

  gulls(verb, item, api) {
    if (verb === "look") return say("elias", "Three gulls, asleep on their posts, dreaming gull dreams of chips.");
    if (verb === "talk") {
      sfx.gull();
      return say("elias", "“Evening, ladies.” One opens an eye, judges me, and goes back to sleep. Fair.");
    }
    if (item === "fish") return say("elias", "Absolutely not. This fish has a cat's name on it, and the cat has my key.");
    if (item) return refuseItem(item, "the gulls");
    f().gullsStartled += 1;
    sfx.gull();
    say("narrator", "A flap, a squawk, a brief parliament of outrage — then they settle again, exactly as before. Gulls forgive nothing and remember less.");
    api.refresh();
  },

  boatBack(verb, item, api) {
    if (verb === "look") return say("elias", "Home is one short row away, and the lamp won't light itself. It has tried. It can't.");
    if (verb === "talk") return say("elias", "“Back we go.” Creak. Yes. We have an understanding.");
    if (item) return refuseItem(item, "the rowboat");
    sfx.splash();
    say("narrator", "Across the black water, oil can held like a baby, Miso supervising from the bow.");
    api.goto("harbor");
  },

  /* ---------------- dawn ---------------- */
  ship(verb) {
    if (verb === "talk") return say("elias", "“Safe home!” I wave both arms. Somewhere aboard, somebody waves back. I choose to believe it.");
    say("narrator", "The mail ship slides past the reef into the morning, sails full, horn sounding once — thank you, in ship.");
  },
  lighthouseDawn(verb) {
    say("elias", "Still turning, even in daylight. Let her. She earned a slow morning, same as us.");
  },
  sun(verb) {
    say("elias", "Sunrise over Lantern Cove. Forty years of these, and the light still feels like it was lit just for us.");
  },
  again(verb, item, api) {
    if (verb === "look") return say("elias", "Another dusk, another ship, another negotiation with a cat. I wouldn't trade it.");
    api.restart();
  },
};

function refuseItem(item, target) {
  sfx.deny();
  const lines = {
    matchbox: `Lighting ${target} would solve the wrong problem, spectacularly.`,
    watch: `Showing the time to ${target} won't hurry it. I checked. Twice.`,
    fish: `The fish is spoken for. ${cap(target)} will have to admire it from afar.`,
    brassKey: `The brass key opens one door in this cove, and ${target} is not it.`,
    oilCan: `An empty can, applied to ${target}. Bold. Useless, but bold.`,
    oilCanFull: `Pouring lamp oil on ${target} is how keepers get retired early.`,
  };
  say("elias", lines[item] ?? `That won't help with ${target}.`);
}

function cap(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Miso: the NPC who remembers. Fed or not, petted or not, she answers
// from the story so far — and at dawn she settles the account.
function catInteraction(verb, item, api, where) {
  const flags = f();
  if (item === "fish" || (verb === "use" && has("fish") && !flags.catFed && !item)) {
    take("fish");
    flags.catFed = true;
    state.cat.mood = "proud";
    sfx.meow();
    setTimeout(() => sfx.purr(), 420);
    if (!flags.keyFound) {
      flags.keyFound = true;
      give("brassKey");
      say("miso", "Mrrp. …Fine. A treaty is a treaty. The brass key was under me the whole time — warm, safe, and now yours. You're welcome.", [
        { label: "“You sat on it all evening?”", run: () => say("miso", "I was keeping it from the gulls. And from you, until you remembered the fish. Priorities, keeper.") },
        { label: "“Thank you, Miso.”", run: () => say("elias", "Thank you, Miso. Truly. Now — the lighthouse door, before that ship finds the reef the hard way.") },
      ]);
    } else {
      say("miso", "A second fish? Keeper, you spoil me. I shall remember this at the next negotiation.");
    }
    return api.refresh();
  }
  if (item === "watch") return say("miso", "Tick. Tock. I sat on your key for three hours and time meant nothing. Feed me and it will mean less.");
  if (item === "matchbox") return say("miso", "Fire near the whiskers? We had an agreement about the whiskers.");
  if (item) return refuseItem(item, "Miso");

  if (verb === "look") {
    if (where === "dawn") return say("elias", "Asleep on my spare coat, one paw over her eyes. Hero of the harbour, off duty.");
    if (flags.catFed) return say("elias", "Fed, pleased, and following me like a small furry harbourmaster. She remembers a kindness, that one.");
    return say("elias", "Miso. Harbour cat, key thief, critic. She's sitting very deliberately on something, and watching the fish crate.");
  }

  if (verb === "talk") {
    state.talkCount.cat += 1;
    sfx.meow();
    if (where === "dawn") {
      return say("miso", "We saved a ship, keeper. I supervised. There will be a second fish, and then a nap in the sun. In that order.", [
        { label: "“Deal. Second fish it is.”", run: () => { sfx.purr(); say("elias", "Deal. Second fish, then the sun. Some treaties are easy to keep."); } },
      ]);
    }
    if (!flags.catFed) {
      return say("miso", "Mrrrow. You want the key. I want the silver fish in that crate. Even you can do this arithmetic, keeper.", [
        { label: "“Where exactly is my key?”", run: () => say("miso", "Safe. Warm. Under a cat of excellent judgement. Fish first, geography second.") },
        { label: "“The ship is coming, Miso.”", run: () => say("miso", "Then row faster with the fish. The reef isn't moving, and neither am I. …The fish, keeper.") },
        { label: "Pet Miso", run: () => petCat(api) },
      ]);
    }
    if (!flags.doorOpen) {
      return say("miso", "Key delivered, fish received, accounts balanced. The door is that way. I shall supervise from the warm spot.", [
        { label: "“You could just give me things.”", run: () => say("miso", "And rob us both of the ceremony? Never. Besides — you like the fish part too.") },
        { label: "Pet Miso", run: () => petCat(api) },
      ]);
    }
    if (!flags.lampLit) {
      return say("miso", flags.oilFilled
        ? "Oil can full, lamp waiting, ship coming. I have done the hard part, which was eating. Your turn."
        : "The logbook says oil, the shelf says can, the dock says barrel. I say: hurry, and mind my tail on the stairs.", [
        { label: "Pet Miso", run: () => petCat(api) },
      ]);
    }
    return say("miso", "Look at that beam. Look at that ship. We are, and I say this humbly, magnificent.");
  }

  // plain Use on the cat = a pet, because that is what Use means to a cat
  petCat(api);
}

function petCat(api) {
  f().catPet += 1;
  sfx.purr();
  const lines = f().catFed
    ? [
        "Purr. Yes. This is also in the treaty, under “ongoing goodwill.”",
        "Purr-purr. The harbour is safe and so is my opinion of you.",
        "Mrrp. Again? …Very well. I am generous in victory.",
      ]
    : [
        "Purr— no. No. Affection is not legal tender. Fish. Fish is legal tender.",
        "Mrrp. I accept the tribute and raise you one (1) fish.",
        "Purring is involuntary and proves nothing. The crate, keeper.",
      ];
  say("miso", lines[Math.min(f().catPet - 1, lines.length - 1)]);
  api.refresh();
}
