import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

export const SKILL_LOCK_PATH = "skill.lock.json";
export const SKILL_DIR = path.join("skills", "anchorbrowser");
export const SKILL_FILE = "SKILL.md";

export const DERIVED_SKILL_TARGETS = [
  {
    dir: path.join("hermes-mcp", "skills", "anchorbrowser-mcp"),
    name: "anchorbrowser-mcp",
  },
];

function normalize(content) {
  return content.replace(/\r\n/g, "\n");
}

export async function readSkillLock(repoRoot) {
  const raw = await fs.readFile(path.join(repoRoot, SKILL_LOCK_PATH), "utf8");
  const lock = JSON.parse(raw);
  for (const key of ["repo", "commit", "path"]) {
    if (typeof lock[key] !== "string" || lock[key] === "") {
      throw new Error(`${SKILL_LOCK_PATH} has no "${key}"`);
    }
  }
  if (!/^[0-9a-f]{40}$/.test(lock.commit)) {
    throw new Error(`${SKILL_LOCK_PATH} "commit" must be a full 40-character commit SHA`);
  }
  return lock;
}

export function rawSkillUrl(lock, relativePath) {
  return `https://raw.githubusercontent.com/${lock.repo}/${lock.commit}/${lock.path}/${relativePath}`;
}

async function readTree(dir) {
  const files = new Map();
  async function walk(current) {
    const entries = await fs.readdir(current, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const relative = path.relative(dir, full).split(path.sep).join("/");
        files.set(relative, normalize(await fs.readFile(full, "utf8")));
      }
    }
  }
  await walk(dir);
  return files;
}

export async function fetchSkillFiles(lock) {
  const url = `https://codeload.github.com/${lock.repo}/tar.gz/${lock.commit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`could not download ${lock.repo} at ${lock.commit}: HTTP ${response.status}`);
  }
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "anchor-skill-"));
  try {
    const archive = path.join(workDir, "skill.tar.gz");
    await fs.writeFile(archive, Buffer.from(await response.arrayBuffer()));
    const extracted = path.join(workDir, "tree");
    await fs.mkdir(extracted);
    await run("tar", ["-xzf", archive, "-C", extracted, "--strip-components=1"]);
    const files = await readTree(path.join(extracted, lock.path));
    if (!files.has(SKILL_FILE)) {
      throw new Error(`${lock.repo}@${lock.commit} has no ${lock.path}/${SKILL_FILE}`);
    }
    return files;
  } finally {
    await fs.rm(workDir, { recursive: true, force: true });
  }
}

export async function readLocalSkill(repoRoot) {
  const files = await readTree(path.join(repoRoot, SKILL_DIR));
  if (!files.has(SKILL_FILE)) {
    throw new Error(`${path.join(SKILL_DIR, SKILL_FILE)} is missing`);
  }
  return files;
}

export async function diffTree(repoRoot, targetDir, expected, source) {
  const actual = await readTree(path.join(repoRoot, targetDir));
  const changes = [];
  for (const [relative, content] of expected) {
    if (actual.get(relative) !== content) {
      changes.push({
        path: path.join(targetDir, relative),
        content,
        reason: `is out of sync with ${source}`,
      });
    }
  }
  for (const relative of actual.keys()) {
    if (!expected.has(relative)) {
      changes.push({
        path: path.join(targetDir, relative),
        content: null,
        reason: `is not part of ${source}`,
      });
    }
  }
  return changes;
}

export function renameSkill(skillContent, name) {
  const renamed = skillContent.replace(/^name:[ \t]*.+$/m, `name: ${name}`);
  if (renamed === skillContent && !new RegExp(`^name:[ \\t]*${name}$`, "m").test(skillContent)) {
    throw new Error(`${SKILL_FILE} has no "name:" line in its frontmatter`);
  }
  return renamed;
}

export async function computeSkillChanges(repoRoot) {
  const lock = await readSkillLock(repoRoot);
  const expected = await fetchSkillFiles(lock);
  return diffTree(repoRoot, SKILL_DIR, expected, `${lock.repo}@${lock.commit.slice(0, 7)}`);
}

export async function computeDerivedSkillChanges(repoRoot) {
  const local = await readLocalSkill(repoRoot);
  const changes = [];
  for (const target of DERIVED_SKILL_TARGETS) {
    const expected = new Map(local);
    expected.set(SKILL_FILE, renameSkill(local.get(SKILL_FILE), target.name));
    changes.push(...(await diffTree(repoRoot, target.dir, expected, SKILL_DIR)));
  }
  return changes;
}

export async function applyChanges(repoRoot, changes) {
  for (const change of changes) {
    const filePath = path.join(repoRoot, change.path);
    if (change.content === null) {
      await fs.rm(filePath, { force: true });
      console.log(`Removed ${change.path}.`);
      continue;
    }
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, change.content, "utf8");
    console.log(`Rewrote ${change.path}.`);
  }
}
