import { promises as fs } from "node:fs";
import path from "node:path";
import { rawSkillUrl, readSkillLock } from "./skill-sync.mjs";

export const SKILL_PATH = path.join("skills", "anchorbrowser", "SKILL.md");
export const GEMINI_PATH = "GEMINI.md";

export function normalizeNewlines(content) {
  return content.replace(/\r\n/g, "\n");
}

export function stripFrontmatter(content) {
  const normalized = normalizeNewlines(content);
  if (!normalized.startsWith("---\n")) {
    return normalized;
  }
  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    return normalized;
  }
  return normalized.slice(closingIndex + "\n---\n".length).replace(/^\n+/, "");
}

export function absolutizeReferenceLinks(content, lock) {
  return content.replace(/\]\((references\/[A-Za-z0-9._/-]+\.md)\)/g, (_match, relativePath) => {
    return `](${rawSkillUrl(lock, relativePath)})`;
  });
}

export async function computeExpectedGemini(repoRoot) {
  const skillRaw = await fs.readFile(path.join(repoRoot, SKILL_PATH), "utf8");
  const lock = await readSkillLock(repoRoot);
  return absolutizeReferenceLinks(stripFrontmatter(skillRaw), lock);
}
