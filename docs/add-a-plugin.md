# Repo layout

This repo is a **static, single-plugin catalog** — repo root **is** the plugin, one plugin per repo. No build step. Most clients get a `SKILL.md` that drives the TypeScript SDK. Hermes also gets a working [browser provider](https://hermes-agent.nousresearch.com/docs/developer-guide/browser-provider-plugin) (`provider.py`) that creates an Anchor session and returns a CDP URL. The root plugin carries no MCP config. Hermes' MCP servers live in `hermes-mcp/`, where the key is a `${ANCHORBROWSER_API_KEY}` reference that Hermes fills in at run time, so no key is stored in this public, git-pinned repo.

If Anchor Browser ever needs a second distinct plugin, it belongs in its own dedicated repo — not nested inside this one. A nested `plugins/<name>/` layout breaks third-party tools (e.g. Hermes Agent's skill "tap") that scan for `skills/` at repo root by convention.

`hermes-mcp/` is one exception, and it is not a second product. Hermes loads MCP servers only from a portable `plugin.json` package, and a folder that has a native `plugin.yaml` (the repo root) is never read as one. The package installs with `hermes plugins install "anchorbrowser/anchorbrowser-plugin#hermes-mcp"`. Root `skills/` is unchanged.

`sbx-kit/anchorbrowser/` is the other exception, and it is not a second plugin either. It is this plugin packaged for [Docker Sandboxes](https://docs.docker.com/ai/sandboxes/): a kit descriptor, a small image recipe, a smoke test and copies of the two skills. A kit's build context is its own directory, so it cannot sit at the repo root beside the other manifests, and it cannot read `skills/` from there. The skill's main file is named `anchorbrowser.md` there rather than `SKILL.md`, so a tool that scans the repo for skills does not find it a second time. See the [kit README](../sbx-kit/anchorbrowser/README.md).

## Names

On Claude Code, Cursor, Codex and Grok the plugin and its marketplace are named `anchorbrowser-sdk` (display name "Anchor Browser SDK"). The name `anchorbrowser` on those clients belongs to the hosted MCP plugin in [anchor-mcp-plugin](https://github.com/anchorbrowser/anchor-mcp-plugin), and two plugins with one name cannot be installed together. Gemini CLI, DeepSeek Harness and Hermes have no such overlap and keep `anchorbrowser`. The skill itself is `anchorbrowser` everywhere.

## Layout

```text
.
├── .claude-plugin/marketplace.json      # Claude Code marketplace (source: ".")
├── .claude-plugin/plugin.json           # Claude Code plugin manifest
├── .codex-plugin/plugin.json            # Codex plugin
├── .cursor-plugin/marketplace.json      # Cursor marketplace (source: ".", repo validator reads this)
├── .cursor-plugin/plugin.json           # Cursor plugin manifest
├── .agents/plugins/marketplace.json     # Generic .agents marketplace (path: ".")
├── .grok-plugin/plugin.json             # Grok plugin
├── .hermes-plugin/plugin.json           # Hermes Agent marketplace manifest
├── .hermes-plugin/plugin.yaml           # Hermes native manifest
├── plugin.yaml                          # Hermes install target (kind: backend)
├── __init__.py                          # Hermes register() — browser provider + skill
├── provider.py                          # Anchor BrowserProvider (CDP session lifecycle)
├── agent_access.py                      # hermes anchorbrowser {setup,challenge,submit}
├── hermes-mcp/                          # Hermes portable package: plugin.json + mcp.json + its own skill
├── sbx-kit/anchorbrowser/               # Docker Sandboxes kit: descriptor, image recipe, skill copies, smoke test
├── tests/hermes/                        # provider unit tests and a live check (run with the Hermes interpreter)
├── docs/hermes.md                       # Hermes settings and disclosure
├── gemini-extension.json                # Gemini CLI extension
├── GEMINI.md                            # Gemini context file (SDK skill body, no mcpServers)
├── package.json                         # DeepSeek Harness bundle (dsh.bundle)
├── cordis.patch.yml                     # DSH layer that inserts dsh-anchorbrowser
├── dsh-plugin.js                        # DSH apply() — registers skills/anchorbrowser
├── plugin.json                          # Open Plugin spec manifest (vendor-neutral, e.g. `npx plugins add`)
├── assets/logo.svg
├── skills/anchorbrowser/SKILL.md        # YAML frontmatter: name + description
└── scripts/
    ├── validate-template.mjs            # run by CI and locally, see "Validate" below
    ├── gemini-sync.mjs                  # shared logic: derive GEMINI.md's expected content from SKILL.md
    ├── sync-gemini.mjs                  # regenerates GEMINI.md; --check fails without writing
    ├── sbx-kit-sync.mjs                 # shared logic: the Docker Sandboxes kit's skill copies and version
    ├── skill-sync.mjs                   # shared logic: download the pinned skill, compare folders, write copies
    ├── sync-skill.mjs                   # refreshes skills/anchorbrowser and the Hermes copy from skill.lock.json; --check fails without writing
    ├── sync-sbx-kit.mjs                 # refreshes sbx-kit/anchorbrowser; --check fails without writing
    ├── version-sync.mjs                 # shared logic: reads the version every manifest must match
    └── sync-version.mjs                 # propagates plugin.json's version to the others; --check fails without writing
```

Every per-format `plugin.json`'s `"skills"` and `"logo"` fields are relative to repo root (`./skills/`, `assets/logo.svg`), and every root marketplace file's `"source"`/`"path"` is `"."`. The root `plugin.json` is a separate, vendor-neutral manifest ([Open Plugin spec](https://github.com/vercel-labs/open-plugin-spec) v1.0.0); it doesn't replace or override any per-client manifest and only needs updating when the plugin's name, version, or metadata changes.

## Updating the skill

The skill is not edited in this repo. Its source is the `anchorbrowser/` folder in [anchorbrowser/skills](https://github.com/anchorbrowser/skills): a short `SKILL.md` that routes to the files under `references/`. Every copy here is generated from one commit of that repo, named in `skill.lock.json`.

To take a new version of the skill:

1. Merge the change in `anchorbrowser/skills`.
2. Put the new commit SHA in `skill.lock.json`.
3. Run the three sync scripts, in this order:

   ```bash
   node scripts/sync-skill.mjs
   node scripts/sync-gemini.mjs
   node scripts/sync-sbx-kit.mjs
   ```

What each one writes:

- `sync-skill.mjs` downloads the pinned commit and rewrites `skills/anchorbrowser/`. It then copies that folder to `hermes-mcp/skills/anchorbrowser-mcp/`, with the skill's `name` set to `anchorbrowser-mcp` so that a tool scanning this repo still finds two different skill names.
- `sync-gemini.mjs` rewrites `GEMINI.md` from the body of `SKILL.md`. Gemini loads one context file and cannot follow `references/`, so the links to reference files become links to the same files on GitHub at the pinned commit.
- `sync-sbx-kit.mjs` rewrites `sbx-kit/anchorbrowser/skills/`: `anchorbrowser.md` is the `SKILL.md`, and `references/` is copied as it is.

DeepSeek Harness and the Hermes backend read `skills/anchorbrowser/` at run time, so they need no extra step.

CI runs `node scripts/validate-template.mjs`, which downloads the pinned commit and compares. It fails when `skills/anchorbrowser/` differs from the pinned commit, or when any copy differs from `skills/anchorbrowser/`. A hand edit to any of these files is reported as drift.

`assets/logo.svg` is the marketplace display logo.

## Bumping the version

`plugin.json`'s `version` tracks this repo's own release tags (`v0.1.0`, `v0.2.0`, ...), the same as the git tags already used for GitHub Releases. The published Cursor marketplace listing is built by `release.yml`, which only runs on a tag push — merging to `main` alone doesn't update it. `plugin.json` is the single source of truth for the others: `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.grok-plugin/plugin.json`, `.hermes-plugin/plugin.json`, `hermes-mcp/plugin.json`, `gemini-extension.json`, and `package.json` must all match it exactly. Keep `plugin.yaml` and `.hermes-plugin/plugin.yaml` on the same version by hand.

To cut a release, bump `plugin.json`'s `version` and run:

```bash
node scripts/sync-version.mjs
node scripts/sync-sbx-kit.mjs
```

The second command sets the `version` in `sbx-kit/anchorbrowser/anchorbrowser.yaml`, which is YAML and so outside what `sync-version.mjs` rewrites.

CI fails if any of them drift out of sync. Once that PR merges to `main`, a second CI job (`tag-release`, in `.github/workflows/validate.yml`) detects the version change and pushes the matching `vX.Y.Z` tag automatically — no one runs `git tag` by hand. That tag push is what triggers `release.yml` to actually validate, package, and publish the release. If `plugin.json`'s version didn't change on a given push to `main`, or a tag for that version already exists, `tag-release` is a no-op.

## Validate

```bash
node scripts/validate-template.mjs
```

Fix all reported errors before committing. This also runs in CI on every pull request and on pushes to `main` (`.github/workflows/validate.yml`).

## Common pitfalls

- Plugin `name` not kebab-case, or not matching a marketplace entry name.
- Missing `.cursor-plugin/plugin.json` at repo root.
- Missing frontmatter keys (`name`, `description`) in `SKILL.md`.
- Broken relative paths for `logo` or `skills` in a manifest.
- A marketplace `source`/`path` pointing at anything other than `"."` — this repo has no nested plugin folder anymore.
- Editing `skills/anchorbrowser/SKILL.md` without running `node scripts/sync-gemini.mjs` afterward — CI fails if `GEMINI.md` drifts out of sync.
- Bumping `plugin.json`'s `version` without running `node scripts/sync-version.mjs` afterward — CI fails if the other manifests drift out of sync.
- Editing a file under `skills/anchorbrowser/`, `hermes-mcp/skills/`, `sbx-kit/anchorbrowser/skills/` or `GEMINI.md` by hand — CI reports it as drift. Change the skill in `anchorbrowser/skills` and run the sync scripts.
- Bumping the version without running `node scripts/sync-sbx-kit.mjs` afterward — CI fails if the Docker Sandboxes kit's version drifts.
