import { promises as fs } from "node:fs";
import path from "node:path";
import { normalizeNewlines } from "./gemini-sync.mjs";
import { diffTree, readLocalSkill, SKILL_DIR, SKILL_FILE } from "./skill-sync.mjs";
import { getSourceVersion, SOURCE_VERSION_PATH } from "./version-sync.mjs";

export const SBX_KIT_DIR = path.join("sbx-kit", "anchorbrowser");
export const SBX_KIT_DESCRIPTOR_PATH = path.join(SBX_KIT_DIR, "anchorbrowser.yaml");
export const SBX_KIT_SKILLS_DIR = path.join(SBX_KIT_DIR, "skills");
export const SBX_KIT_SKILL_FILE = "anchorbrowser.md";

const descriptorVersionPattern = /^version:[ \t]*"([^"]*)"[ \t]*$/m;

export function replaceDescriptorVersion(raw, newVersion) {
  const match = raw.match(descriptorVersionPattern);
  if (!match) {
    throw new Error('no top-level `version: "..."` line found');
  }
  const updated = raw.replace(descriptorVersionPattern, `version: "${newVersion}"`);
  return { updated, previousVersion: match[1] };
}

async function readNormalized(filePath) {
  const raw = await fs.readFile(filePath, "utf8").catch(() => null);
  return raw === null ? null : normalizeNewlines(raw);
}

export async function computeSbxKitChanges(repoRoot) {
  const local = await readLocalSkill(repoRoot);
  const expected = new Map();
  for (const [relative, content] of local) {
    expected.set(relative === SKILL_FILE ? SBX_KIT_SKILL_FILE : relative, content);
  }
  const changes = await diffTree(repoRoot, SBX_KIT_SKILLS_DIR, expected, SKILL_DIR);

  const sourceVersion = await getSourceVersion(repoRoot);
  const descriptor = await readNormalized(path.join(repoRoot, SBX_KIT_DESCRIPTOR_PATH));
  if (descriptor === null) {
    throw new Error(`${SBX_KIT_DESCRIPTOR_PATH} is missing`);
  }
  const { updated, previousVersion } = replaceDescriptorVersion(descriptor, sourceVersion);
  if (previousVersion !== sourceVersion) {
    changes.push({
      path: SBX_KIT_DESCRIPTOR_PATH,
      content: updated,
      reason: `has version "${previousVersion}", which does not match ${SOURCE_VERSION_PATH}'s version "${sourceVersion}"`,
    });
  }

  return changes;
}
