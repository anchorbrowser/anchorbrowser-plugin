# Anchor over MCP

The servers, how to connect them and what each offers: https://docs.anchorbrowser.io/advanced/mcp.md

Each tool's own description carries its inputs, so read it before calling. Tool names below are bare; a client may show them with a server prefix.

## The servers

| Server | URL | Holds |
| --- | --- | --- |
| Main | `https://api.anchorbrowser.io/v1/mcp` | Web tasks, the action index, saved tasks, sessions, logins, docs search, and `call_endpoint_*` for the rest of the API |
| Browser | `https://api.anchorbrowser.io/v1/mcp/browser` | `anchor_*` tools that drive a live page step by step |
| Actions | `https://api.anchorbrowser.io/v1/mcp/actions` | `find_actions` and `run_action`: the action index as its own server |

The main server alone covers every job. The other two are optional.

## Pick a tool

Take the first rung that fits. The reasoning behind the order is in [tasks.md](tasks.md).

1. **A saved task the user names.** `list_tasks`, `run_task` once the user approves the run, then `get_execution` with `wait_seconds`.
2. **A known site.** `search_action_index` with the bare domain, then `execute_action_index`. With the Actions server: `find_actions`, then `run_action`.
3. **Any other web goal.** `perform_web_task`, then poll `get_web_task_status` until `COMPLETED` or `FAILED`, then read `result.status`.
4. **Driving the page yourself.** The Browser server's `anchor_*` tools. They open their own browser on the first call, so session settings and saved logins belong to rungs 2 and 3. Finish with `anchor_close`.
5. **Anything else in the API.** `list_endpoints`, `get_endpoint`, then `call_endpoint_read` or `call_endpoint_write`.

## A configured session

`create_session` builds the browser that rungs 2 and 3 run in: pass the `id` it returns as `sessionId`. Which settings to pass: [configuration.md](configuration.md). Logins: [logins.md](logins.md). To let the user watch or take over, share the `live_view_url` it returns.

## Close

- `end_session` for each `create_session`, on success and on failure.
- `perform_web_task` and `execute_action_index` without a `sessionId` open their own session and leave it running. Take the `sessionId` from the result and end it.
- `anchor_close` for a browser the `anchor_*` tools opened.
- A session the user supplied, or asked to keep, stays open.

## Done when

`result.status` has been read and reported, and every session the job opened has ended.
