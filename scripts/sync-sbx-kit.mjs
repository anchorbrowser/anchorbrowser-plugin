#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";
import { computeSbxKitChanges, SBX_KIT_DIR } from "./sbx-kit-sync.mjs";

const repoRoot = process.cwd();
const checkOnly = process.argv.includes("--check");

const changes = await computeSbxKitChanges(repoRoot);

if (changes.length === 0) {
  console.log(`${SBX_KIT_DIR} is in sync with the skills and plugin.json.`);
  process.exit(0);
}

if (checkOnly) {
  for (const change of changes) {
    console.error(`${change.path} ${change.reason}.`);
  }
  console.error("Run `node scripts/sync-sbx-kit.mjs` to fix.");
  process.exit(1);
}

for (const change of changes) {
  const filePath = path.join(repoRoot, change.path);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, change.content, "utf8");
  console.log(`Rewrote ${change.path}.`);
}
