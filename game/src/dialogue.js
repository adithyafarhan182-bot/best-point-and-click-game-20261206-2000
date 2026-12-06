// dialogue.js — who is speaking, what they say, and the choices Elias
// can answer with. Lines type in quickly; a click on the bar completes
// them, so pacing never leaves the player waiting.

const speakerEl = () => document.getElementById("speaker");
const textEl = () => document.getElementById("dialogue-text");
const choicesEl = () => document.getElementById("choices");

const SPEAKERS = {
  elias: { label: "ELIAS, THE KEEPER", cls: "" },
  miso: { label: "MISO, THE CAT", cls: "cat" },
  narrator: { label: "LANTERN COVE", cls: "narrator" },
};

let typeTimer = null;
let fullLine = "";
let instant = false; // staged screenshots render the finished line

export function setInstantDialogue(value) {
  instant = value;
}

export function say(who, line, choices = null) {
  const speaker = SPEAKERS[who] ?? SPEAKERS.narrator;
  speakerEl().textContent = speaker.label;
  speakerEl().className = speaker.cls;
  fullLine = line;
  clearInterval(typeTimer);
  const el = textEl();
  if (instant) {
    el.textContent = line;
  } else {
    el.textContent = "";
    let shown = 0;
    typeTimer = setInterval(() => {
      shown = Math.min(line.length, shown + 4);
      el.textContent = line.slice(0, shown);
      if (shown >= line.length) clearInterval(typeTimer);
    }, 14);
  }
  renderChoices(choices);
}

export function finishLine() {
  clearInterval(typeTimer);
  textEl().textContent = fullLine;
}

function renderChoices(choices) {
  const box = choicesEl();
  box.replaceChildren();
  if (!choices || choices.length === 0) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  for (const choice of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.textContent = choice.label;
    button.addEventListener("click", () => {
      box.hidden = true;
      choice.run();
    });
    box.appendChild(button);
  }
}

export function clearChoices() {
  choicesEl().hidden = true;
  choicesEl().replaceChildren();
}
