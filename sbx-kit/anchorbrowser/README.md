> [!NOTE]
> This kit uses Docker's experimental [Sandbox Kit v3](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md) format. The format and its runtime behavior may still change.

# Anchor Browser kit for Docker Sandboxes

A mixin kit that gives the agent inside a [Docker Sandbox](https://docs.docker.com/ai/sandboxes/) access to [Anchor Browser](https://anchorbrowser.io) cloud browsers. It adds five things:

- Anchor's three hosted MCP servers, registered with Claude Code and Codex.
- The Anchor API key as a proxy-managed credential. The real key never enters the sandbox.
- Network access to the Anchor API and to the CDP endpoint, and nothing wider.
- One skill, `anchorbrowser`: a short guide that routes to reference files on configuration, blocked runs, logins, tasks, the MCP tools and the SDKs.
- `anchorbrowser-smoke`, a check you run inside the sandbox.

Tested with `sbx` 0.55.0 on the `claude`, `codex` and `shell` workloads.

## Prerequisites

Get an API key at [app.anchorbrowser.io](https://app.anchorbrowser.io/api-keys) and store it once on the host:

```console
sbx secret set anchorbrowser
```

## Usage

From a clone of this repo:

```console
sbx run claude --kit ./sbx-kit/anchorbrowser
```

Straight from GitHub. Docker Sandboxes only loads kits from Docker Hub by default, so allow this org first. `kit.allowedSources` takes the complete list, so keep the entries you already have:

```console
sbx settings get kit.allowedSources
sbx settings set kit.allowedSources '["docker.io/","dhi.io/","github.com/anchorbrowser/"]'
sbx run claude --kit "git+https://github.com/anchorbrowser/anchorbrowser-plugin.git#dir=sbx-kit/anchorbrowser"
```

On the first run `sbx` asks you to approve sending the `anchorbrowser` key to `api.anchorbrowser.io`. Approve it. The key itself already sits in the secret store.

Replace `claude` with `codex`, `shell` or any other v3 workload.

## Check the setup

Inside the sandbox:

```console
anchorbrowser-smoke
```

It checks that the key is accepted, creates a session, opens the CDP websocket, calls the hosted MCP endpoint, then ends the session and confirms nothing is left running. It exits non-zero if any step fails.

## What works where

Docker's stock `claude`, `codex` and `shell` images ship Python and `pip`, and no Node.

| Path | On the stock images |
| :--- | :--- |
| MCP tools | Work. Claude Code connects to all three servers. Codex gets them in `~/.codex/config.toml`. |
| REST with `curl` | Works. |
| Python SDK | `pip install --user anchorbrowser` works, and so do sessions and tasks. |
| Playwright from Python | Its driver needs the `libatomic1` system library, which these images lack. |
| TypeScript SDK | Needs Node. Add Docker's Playwright mixin, which brings Node 24. |

To write and run TypeScript against a session, combine the two kits:

```console
sbx run claude --kit docker.io/sbx/playwright:1.65.1-0 --kit ./sbx-kit/anchorbrowser
```

In that sandbox `npm install anchorbrowser` and the SDK's `createBrowser()` connect to a live Anchor session.

## How auth works

The kit declares a `credential@1` capability for the service `anchorbrowser`. Inside the sandbox `ANCHORBROWSER_API_KEY` holds a placeholder. The sandbox proxy adds the real key as the `anchor-api-key` header on every request to `api.anchorbrowser.io`, so the SDKs, `curl` and the MCP clients all authenticate without ever seeing it.

Only `api.anchorbrowser.io` gets the header. The CDP websocket on `connect.anchorbrowser.io` is passed through untouched, and the `cdp_url` Anchor returns carries no API key.

## Network

| Host | Why |
| :--- | :--- |
| `api.anchorbrowser.io` | REST API and the hosted MCP servers |
| `connect.anchorbrowser.io` | CDP websocket of a session |
| `pypi.org`, `files.pythonhosted.org` | `pip install anchorbrowser` |
| `registry.npmjs.org` | `npm install anchorbrowser` |

The live view on `live.anchorbrowser.io` is left out on purpose. You open it in your own browser, not from the sandbox.

## MCP servers

| Name | URL |
| :--- | :--- |
| `anchor` | `https://api.anchorbrowser.io/v1/mcp` |
| `anchor-browser` | `https://api.anchorbrowser.io/v1/mcp/browser` |
| `anchor-actions` | `https://api.anchorbrowser.io/v1/mcp/actions` |

The kit registers them when the sandbox is created and again on every start, so the agent has them from its first session. For other agents, add the URLs by hand. No header is needed, because the proxy supplies it.

To leave the agent's MCP config alone:

```console
sbx run claude --kit ./sbx-kit/anchorbrowser --kit-arg mcp=none
```

## Known limits

- Codex tool calls were not exercised end to end. The servers are registered and listed as enabled.
- A kit cannot be added to a sandbox that already exists. Create a new sandbox to pick up a change.
- Cloud sandboxes (`sbx --cloud`) were not tested. They do not support bundled skills.

## Maintaining the kit

`skills/anchorbrowser.md` and `skills/references/` are a copy of the skill in this repo's `skills/anchorbrowser/`, and the descriptor's `version` follows `plugin.json`. A kit's build context is its own directory, so it cannot read them from the repo root. After the skill changes or the version is bumped, run:

```console
node scripts/sync-sbx-kit.mjs
```

CI fails if the copies or the version drift.

## Cleanup

The kit writes nothing to the host. Remove the stored key with `sbx secret rm anchorbrowser`.
