<p align="center">
  <img src="assets/logo.svg" width="88" height="88" alt="Anchor Browser" />
</p>

<h1 align="center">Anchor Browser Plugin</h1>

<p align="center">
  <b>Cloud browsers for AI agents, in the agent you already use.</b><br />
  One plugin teaches eight agents to run web tasks, get past bot walls, and work inside logged-in sites with <a href="https://anchorbrowser.io">Anchor Browser</a>.
</p>

<p align="center">
  <a href="https://docs.anchorbrowser.io"><img src="https://img.shields.io/badge/Docs-anchorbrowser-1378D1?style=for-the-badge&labelColor=0B0C0E" alt="Docs" /></a>
  <a href="https://app.anchorbrowser.io/api-keys"><img src="https://img.shields.io/badge/API_key-get_one-1378D1?style=for-the-badge&labelColor=0B0C0E" alt="Get an API key" /></a>
  <a href="https://github.com/anchorbrowser/anchorbrowser-plugin/releases"><img src="https://img.shields.io/github/v/release/anchorbrowser/anchorbrowser-plugin?style=for-the-badge&label=release&labelColor=0B0C0E&color=E5DEC9" alt="Latest release" /></a>
  <a href="https://github.com/anchorbrowser/anchorbrowser-plugin/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/anchorbrowser/anchorbrowser-plugin/validate.yml?branch=main&style=for-the-badge&label=validate&labelColor=0B0C0E" alt="Validate" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-E5DEC9?style=for-the-badge&labelColor=0B0C0E" alt="MIT" /></a>
</p>

---

## What you get

- **A skill that knows Anchor.** A short guide your agent loads on demand. It reads the Anchor docs before it writes a request, then follows one reference file for the job: session configuration, a blocked run, logins, tasks, single-page extraction, the MCP tools or the SDKs.
- **The right setup for the site.** The skill starts with the lightest session and moves up one step at a time (proxy, extra stealth, captcha solving, a residential IP, Mac hardware) only when a run shows the site needs it.
- **No sessions left running.** Every path ends the browser sessions it opened, so a finished task stops billing.

No local server. No build step. On Hermes the plugin also adds a browser provider, and the Docker Sandboxes kit registers Anchor's hosted MCP servers.

## Install

Pick your agent. Each card has the short form; the full steps are under [Install details](#install-details).

<table>
<tr>
<td width="50%" valign="top">
<h3><img src="assets/logos/claude.svg" width="28" height="28" alt="">&nbsp; <a href="#claude-code">Claude Code</a></h3>
<code>claude plugin marketplace add anchorbrowser/anchorbrowser-plugin</code><br><code>claude plugin install anchorbrowser-sdk@anchorbrowser-sdk</code>
</td>
<td width="50%" valign="top">
<h3><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/cursor-dark.svg"><img src="assets/logos/cursor.svg" width="28" height="28" alt=""></picture>&nbsp; <a href="#cursor">Cursor</a></h3>
<code>/add-plugin anchorbrowser-sdk@https://github.com/anchorbrowser/anchorbrowser-plugin</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/codex-dark.svg"><img src="assets/logos/codex.svg" width="28" height="28" alt=""></picture>&nbsp; <a href="#codex">Codex</a></h3>
<code>codex plugin marketplace add anchorbrowser/anchorbrowser-plugin</code><br><code>codex plugin add anchorbrowser-sdk@anchorbrowser-sdk</code>
</td>
<td width="50%" valign="top">
<h3><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/grok-dark.svg"><img src="assets/logos/grok.svg" width="28" height="28" alt=""></picture>&nbsp; <a href="#grok">Grok</a></h3>
<code>grok plugin marketplace add anchorbrowser/anchorbrowser-plugin</code><br><code>grok plugin install anchorbrowser-sdk --trust</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><img src="assets/logos/gemini.svg" width="28" height="28" alt="">&nbsp; <a href="#gemini-cli">Gemini CLI</a></h3>
<code>gemini extensions install https://github.com/anchorbrowser/anchorbrowser-plugin --ref=main</code>
</td>
<td width="50%" valign="top">
<h3><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/deepseek-dark.svg"><img src="assets/logos/deepseek.svg" width="28" height="28" alt=""></picture>&nbsp; <a href="#deepseek-harness">DeepSeek Harness</a></h3>
<code>dsh plugin --profile web add github:anchorbrowser/anchorbrowser-plugin</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/hermes-dark.svg"><img src="assets/logos/hermes.svg" width="28" height="28" alt=""></picture>&nbsp; <a href="#hermes-agent">Hermes Agent</a></h3>
<code>hermes plugins install anchorbrowser/anchorbrowser-plugin --enable</code>
</td>
<td width="50%" valign="top">
<h3><img src="assets/logos/docker.svg" width="28" height="28" alt="">&nbsp; <a href="#docker-sandboxes">Docker Sandboxes</a></h3>
<code>sbx secret set anchorbrowser</code><br><code>sbx run claude --kit ./sbx-kit/anchorbrowser</code>
</td>
</tr>
</table>

Then set your key and ask for something on the web:

```bash
export ANCHORBROWSER_API_KEY="your-api-key"
```

> Go to Hacker News and get the top 5 stories.

> This store shows a bot check. Which session settings should I try, and why?

> Take a screenshot of example.com and save it as a PDF too.

**Two Anchor plugins, two names.** This repo is the SDK plugin. On Claude Code, Cursor, Codex and Grok it installs as `anchorbrowser-sdk`. The plugin named `anchorbrowser` on those clients is the hosted MCP plugin from [anchor-mcp-plugin](https://github.com/anchorbrowser/anchor-mcp-plugin): tools over OAuth, no API key. Install one of them, since both carry the same skill.

## The skill

`skills/anchorbrowser/SKILL.md` is a router. It sends the agent to one file under `references/`:

| File | When the agent reads it |
| :--- | :--- |
| [`configuration.md`](skills/anchorbrowser/references/configuration.md) | Choosing session settings for a site |
| [`blocked.md`](skills/anchorbrowser/references/blocked.md) | A run was blocked, challenged or came back empty |
| [`logins.md`](skills/anchorbrowser/references/logins.md) | The site needs an account |
| [`tasks.md`](skills/anchorbrowser/references/tasks.md) | A web goal in plain language, or a job that repeats |
| [`extraction.md`](skills/anchorbrowser/references/extraction.md) | One page fetched, captured or printed |
| [`mcp.md`](skills/anchorbrowser/references/mcp.md) | Calling Anchor through its MCP tools |
| [`sdk.md`](skills/anchorbrowser/references/sdk.md) | Calling Anchor from TypeScript or Python |

The files link to the [Anchor docs](https://docs.anchorbrowser.io) for request bodies, defaults and limits, so they stay correct when the product changes. The skill is maintained in [anchorbrowser/skills](https://github.com/anchorbrowser/skills) and copied here by a script that CI checks.

## Install details

<a id="claude-code"></a>

<details>
<summary><img src="assets/logos/claude.svg" width="18" height="18" alt="">&nbsp; <b>Claude Code</b></summary>

Two steps: add this repo as a marketplace, then install the plugin.

Docs: [Discover and install plugins](https://code.claude.com/docs/en/discover-plugins).

**In a Claude Code session**

```text
/plugin marketplace add anchorbrowser/anchorbrowser-plugin
/plugin install anchorbrowser-sdk@anchorbrowser-sdk
```

Pick a scope when the details pane opens:

| Scope | Who gets it |
| :--- | :--- |
| **User** | You, across all projects |
| **Project** | Everyone who clones the repo (writes `.claude/settings.json`) |
| **Local** | You, this repo only |

If the summary says `Run /reload-plugins to activate.`, run `/reload-plugins`.

If that warns about re-reading the conversation, use `/reload-plugins --force`.

**From your terminal**

```bash
claude plugin marketplace add anchorbrowser/anchorbrowser-plugin
claude plugin install anchorbrowser-sdk@anchorbrowser-sdk
```

Installs to **user** scope by default.

Pass `--scope project` or `--scope local` to change it.

CLI installs load the next time you start Claude Code, or after `/reload-plugins` in an open session.

**Or browse**

Run `/plugin` → **Discover** and install `anchorbrowser-sdk` from the `anchorbrowser-sdk` marketplace.

The skill is `/anchorbrowser-sdk:anchorbrowser`.

Set `ANCHORBROWSER_API_KEY` and ask Claude to drive a page.

</details>

<a id="cursor"></a>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/cursor-dark.svg"><img src="assets/logos/cursor.svg" width="18" height="18" alt=""></picture>&nbsp; <b>Cursor</b></summary>

[![Add to Cursor](https://img.shields.io/badge/Add_to_Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white)](https://cursor.com/link/prompt?text=%2Fadd-plugin%20anchorbrowser-sdk%40https%3A%2F%2Fgithub.com%2Fanchorbrowser%2Fanchorbrowser-plugin)

That opens Cursor with this command ready to run. Confirm the prompt to install.

```text
/add-plugin anchorbrowser-sdk@https://github.com/anchorbrowser/anchorbrowser-plugin
```

You can also add the marketplace, then install the plugin in the UI.

There is no non-interactive install CLI yet.

Docs: [Cursor plugins](https://cursor.com/docs/plugins).

```bash
cursor-agent plugin marketplace add https://github.com/anchorbrowser/anchorbrowser-plugin
```

Then either:

- **Customize** in the sidebar → find `anchorbrowser-sdk` → **Install** (project or user scope)

- Or run `cursor-agent`, type `/plugin`, open **Marketplace**, and install it there

</details>

<a id="codex"></a>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/codex-dark.svg"><img src="assets/logos/codex.svg" width="18" height="18" alt=""></picture>&nbsp; <b>Codex</b></summary>

```bash
codex plugin marketplace add anchorbrowser/anchorbrowser-plugin
codex plugin add anchorbrowser-sdk@anchorbrowser-sdk
```

Docs: [Build plugins](https://developers.openai.com/codex/plugins/build).

Refresh later with `codex plugin marketplace upgrade`.

</details>

<a id="grok"></a>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/grok-dark.svg"><img src="assets/logos/grok.svg" width="18" height="18" alt=""></picture>&nbsp; <b>Grok</b></summary>

```bash
grok plugin marketplace add anchorbrowser/anchorbrowser-plugin
grok plugin install anchorbrowser-sdk --trust
```

`--trust` is required to activate the plugin. Without it, Grok shows the source and stops.

Browse from the TUI with `/plugins` or `/marketplace`.

Docs: [Skills, plugins, and marketplaces](https://docs.x.ai/build/features/skills-plugins-marketplaces).

</details>

<a id="gemini-cli"></a>

<details>
<summary><img src="assets/logos/gemini.svg" width="18" height="18" alt="">&nbsp; <b>Gemini CLI</b></summary>

```bash
gemini extensions install https://github.com/anchorbrowser/anchorbrowser-plugin --ref=main
```

`--ref=main` installs from the default branch (Gemini otherwise prefers a GitHub release).

Restart the session after install.

Update later with `gemini extensions update`.

Docs: [Gemini CLI extensions](https://google-gemini.github.io/gemini-cli/docs/extensions/).

</details>

<a id="deepseek-harness"></a>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/deepseek-dark.svg"><img src="assets/logos/deepseek.svg" width="18" height="18" alt=""></picture>&nbsp; <b>DeepSeek Harness</b></summary>

```bash
dsh plugin --profile web add github:anchorbrowser/anchorbrowser-plugin
```

This installs the `dsh-anchorbrowser` bundle and registers the `anchorbrowser` skill.

Restart `dsh web` after install, then set `ANCHORBROWSER_API_KEY`.

Without a global `dsh` on your PATH:

```bash
npx -p @deepseek-ai/dsh dsh plugin --profile web add github:anchorbrowser/anchorbrowser-plugin
```

Docs: [Package and install a plugin](https://deepseek-harness.github.io/deepseek-harness/en/develop/basic/publish).

</details>

<a id="hermes-agent"></a>

<details>
<summary><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/hermes-dark.svg"><img src="assets/logos/hermes.svg" width="18" height="18" alt=""></picture>&nbsp; <b>Hermes Agent</b></summary>

[![Install in Hermes](https://img.shields.io/badge/Install_in_Hermes-5B4BDB?style=for-the-badge)](https://cdn.jsdelivr.net/gh/anchorbrowser/anchorbrowser-plugin@main/docs/install-hermes.html)

That opens a short page which launches Hermes Desktop and asks you to confirm. Nothing installs until you do.

Or from the terminal:

```bash
hermes plugins install anchorbrowser/anchorbrowser-plugin --enable
```

Then pick **Anchor Browser** in `hermes tools`, or set `browser.cloud_provider` to `anchorbrowser`.

The skill is also registered as `anchorbrowser:anchorbrowser`.

Proxy country, captcha solving, extra stealth, saved profiles, managed logins, extensions, timeouts and the
rest of Anchor's session options are plain settings. The full list is in [docs/hermes.md](docs/hermes.md).

For Anchor's own tools inside Hermes (web tasks from a prompt, the action index, managed logins, saved tasks,
step-by-step control of a live browser), add the MCP package. It registers Anchor's three hosted MCP servers:

```bash
hermes plugins install "anchorbrowser/anchorbrowser-plugin#hermes-mcp" --enable
```

Docs: [Hermes plugins](https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins).

Skill tap only (no browser backend):

```bash
hermes skills tap add anchorbrowser/anchorbrowser-plugin
hermes skills install anchorbrowser/anchorbrowser-plugin/anchorbrowser
```

</details>

<a id="docker-sandboxes"></a>

<details>
<summary><img src="assets/logos/docker.svg" width="18" height="18" alt="">&nbsp; <b>Docker Sandboxes</b></summary>

If your agent runs in a [Docker Sandbox](https://docs.docker.com/ai/sandboxes/), add the kit in [`sbx-kit/anchorbrowser`](sbx-kit/anchorbrowser). It registers Anchor's three hosted MCP servers with Claude Code and Codex, bundles the skills, and keeps the API key on the host: the sandbox proxy adds it to requests, so the agent never sees it.

```console
sbx secret set anchorbrowser
sbx run claude --kit ./sbx-kit/anchorbrowser
```

Run `anchorbrowser-smoke` inside the sandbox to check the setup. The GitHub install form and the known limits are in the [kit README](sbx-kit/anchorbrowser/README.md).

</details>

## API key

Cloud sessions, identities, proxies, and CAPTCHA solving need an Anchor Browser API key:

```bash
export ANCHORBROWSER_API_KEY="your-api-key"   # also accepts ANCHOR_API_KEY
```

Get a key at [app.anchorbrowser.io](https://app.anchorbrowser.io/api-keys). In Hermes, run `hermes anchorbrowser setup` to paste it. Agent Access is suspended for now.

Install the `anchorbrowser` package from npm when using the TypeScript SDK.

## What's inside

| Path | Format |
| :--- | :--- |
| `.claude-plugin/marketplace.json` | Claude Code marketplace |
| `.codex-plugin/plugin.json` | Codex plugin |
| `.cursor-plugin/marketplace.json` | Cursor marketplace |
| `.agents/plugins/marketplace.json` | Generic `.agents` marketplace |
| `.grok-plugin/plugin.json` | Grok plugin |
| `.hermes-plugin/plugin.json` | Hermes Agent plugin |
| `hermes-mcp/` | Hermes Agent MCP package (Anchor's hosted MCP servers) |
| `gemini-extension.json` | Gemini CLI extension (loads the skill from `skills/`) |
| `package.json` + `cordis.patch.yml` | DeepSeek Harness bundle (`dsh-anchorbrowser`) |
| `sbx-kit/anchorbrowser/` | Docker Sandboxes kit (hosted MCP servers, the skill, proxy-managed key) |

See [`docs/add-a-plugin.md`](docs/add-a-plugin.md) for the full repo layout and how to update the plugin.

## Resources

| | |
| :--- | :--- |
| Anchor Browser | [anchorbrowser.io](https://anchorbrowser.io) · [docs](https://docs.anchorbrowser.io) · [API reference](https://docs.anchorbrowser.io/api-reference) |
| SDKs | [TypeScript](https://github.com/anchorbrowser/AnchorBrowser-SDK-Typescript) · [Python](https://github.com/anchorbrowser/AnchorBrowser-SDK-Python) |
| This repo | [Add or update the plugin](docs/add-a-plugin.md) · [Skill source](https://github.com/anchorbrowser/skills) |
| Agent plugin docs | [Claude Code](https://code.claude.com/docs/en/discover-plugins) · [Cursor](https://cursor.com/docs/plugins) · [Codex](https://developers.openai.com/codex/plugins) · [Grok](https://docs.x.ai/build/features/skills-plugins-marketplaces) · [Gemini CLI](https://geminicli.com/docs/extensions/) · [DeepSeek Harness](https://deepseek-harness.github.io/deepseek-harness/en/develop/basic/publish) · [Hermes](https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins) · [Docker Sandboxes](https://docs.docker.com/ai/sandboxes/) |
