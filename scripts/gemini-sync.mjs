import { promises as fs } from "node:fs";
import path from "node:path";

export const SKILL_PATH = path.join("skills", "anchorbrowser", "SKILL.md");
export const GEMINI_PATH = "GEMINI.md";

export function normalizeNewlines(content) {
  return content.replace(/\r\n/g, "\n");
}

export function readFrontmatterValue(content, key) {
  const normalized = normalizeNewlines(content);
  if (!normalized.startsWith("---\n")) {
    throw new Error(`${SKILL_PATH} has no frontmatter`);
  }
  const closingIndex = normalized.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    throw new Error(`${SKILL_PATH} has no closing frontmatter line`);
  }
  const line = normalized
    .slice(4, closingIndex)
    .split("\n")
    .find((candidate) => candidate.startsWith(`${key}:`));
  if (line === undefined) {
    throw new Error(`${SKILL_PATH} has no "${key}" in its frontmatter`);
  }
  const value = line.slice(key.length + 1).trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    return JSON.parse(value);
  }
  if (value === "") {
    throw new Error(`${SKILL_PATH} has an empty "${key}"`);
  }
  return value;
}

export async function computeExpectedGemini(repoRoot) {
  const skillRaw = await fs.readFile(path.join(repoRoot, SKILL_PATH), "utf8");
  const name = readFrontmatterValue(skillRaw, "name");
  const description = readFrontmatterValue(skillRaw, "description");
  return [
    "# Anchor Browser",
    "",
    `This extension bundles the \`${name}\` skill. Activate it before any Anchor Browser work.`,
    "",
    description,
    "",
    "The skill is a short guide that routes to reference files on session configuration, blocked runs, logins, tasks, single-page extraction, the MCP tools and the SDKs. Follow it instead of writing Anchor calls from memory.",
    "",
  ].join("\n");
}
