// main.ts — hands "The Keeper's Last Light" in: copies game/ and
// screenshots/ from this repository to the output directory and writes
// dossier.json there with the kit's buildDossier. Node standard library
// only, no network, and both grader runs write identical bytes because
// the copy walks every directory in sorted order.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty's caps, exactly as RULES.txt states them.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function copyTree(source: string, target: string): number {
  mkdirSync(target, { recursive: true });
  let copied = 0;
  const entries = readdirSync(source).sort();
  for (const name of entries) {
    const from = join(source, name);
    const to = join(target, name);
    if (statSync(from).isDirectory()) {
      copied += copyTree(from, to);
    } else {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

function handIn(): void {
  for (const part of ["game", "screenshots"]) {
    const source = join(repoDir, part);
    if (!existsSync(source)) {
      throw new Error(`missing ${part}/ beside main.ts — nothing to hand in`);
    }
  }
  mkdirSync(outputDir, { recursive: true });
  // Start clean so a stale file from an earlier run can never sneak in.
  for (const part of ["game", "screenshots", "dossier.json"]) {
    rmSync(join(outputDir, part), { recursive: true, force: true });
  }
  const gameFiles = copyTree(join(repoDir, "game"), join(outputDir, "game"));
  const shots = copyTree(join(repoDir, "screenshots"), join(outputDir, "screenshots"));
  if (shots < 3 || shots > 4) {
    throw new Error(`screenshots/ holds ${shots} files; the bounty wants 3 or 4`);
  }
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(
    `The Keeper's Last Light: ${gameFiles} game files, ${shots} screenshots, ` +
    `dossier.json ${dossier.byteLength} bytes -> ${outputDir}`,
  );
}

handIn();
