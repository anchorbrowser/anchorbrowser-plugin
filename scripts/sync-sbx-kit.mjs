#!/usr/bin/env node

import process from "node:process";
import { computeSbxKitChanges, SBX_KIT_DIR } from "./sbx-kit-sync.mjs";
import { applyChanges } from "./skill-sync.mjs";

const repoRoot = process.cwd();
const checkOnly = process.argv.includes("--check");

const changes = await computeSbxKitChanges(repoRoot);

if (changes.length === 0) {
  console.log(`${SBX_KIT_DIR} is in sync with the skill and plugin.json.`);
  process.exit(0);
}

if (checkOnly) {
  for (const change of changes) {
    console.error(`${change.path} ${change.reason}.`);
  }
  console.error("Run `node scripts/sync-sbx-kit.mjs` to fix.");
  process.exit(1);
}

await applyChanges(repoRoot, changes);
