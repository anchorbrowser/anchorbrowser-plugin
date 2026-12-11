#!/usr/bin/env node

import process from "node:process";
import {
  applyChanges,
  computeDerivedSkillChanges,
  computeSkillChanges,
  SKILL_DIR,
  SKILL_LOCK_PATH,
} from "./skill-sync.mjs";

const repoRoot = process.cwd();
const checkOnly = process.argv.includes("--check");

const upstream = await computeSkillChanges(repoRoot);

if (checkOnly) {
  const derived = await computeDerivedSkillChanges(repoRoot);
  const changes = [...upstream, ...derived];
  if (changes.length === 0) {
    console.log(`${SKILL_DIR} and its copies match the commit pinned in ${SKILL_LOCK_PATH}.`);
    process.exit(0);
  }
  for (const change of changes) {
    console.error(`${change.path} ${change.reason}.`);
  }
  console.error("Run `node scripts/sync-skill.mjs` to fix.");
  process.exit(1);
}

await applyChanges(repoRoot, upstream);
const derived = await computeDerivedSkillChanges(repoRoot);
await applyChanges(repoRoot, derived);

if (upstream.length === 0 && derived.length === 0) {
  console.log(`${SKILL_DIR} and its copies already match the commit pinned in ${SKILL_LOCK_PATH}.`);
}
