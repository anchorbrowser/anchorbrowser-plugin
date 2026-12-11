---
name: anchorbrowser-mcp
description: Cloud browser work through the Anchor Browser MCP tools. Use when those tools are connected and a task needs a real browser, a site blocks plain HTTP or automated browsers, a login is needed, or the same web job will run again.
---

# Anchor Browser over MCP

Anchor runs real browsers in the cloud. A session is one isolated browser, and it bills until it ends. So every task has the same shape: pick the cheapest tool that fits, run it, **close** what it opened, report what came back.

Tool names below are bare; a client may show them with a server prefix. Each tool's own description carries its inputs. This skill carries what spans tools.

## Pick a tool

Take the first rung that fits.

1. **A saved automation the user names.** `list_tasks` to find it, `run_task` once the user approves the run, then `get_execution` with `wait_seconds`. Done when the execution reaches a terminal status.
2. **A known site.** `search_action_index` with the bare domain, for example `amazon.com`. A match runs with `execute_action_index`: fixed code, no AI steps, the fastest and cheapest path. An empty list is final, so go to rung 3. With an `anchor-actions` server connected, `find_actions` and `run_action` are this same rung.
3. **Any other web goal.** `perform_web_task` with a plain-language `prompt`, a start `url` when known, and an `output_schema` when the answer must be structured. Poll `get_web_task_status` until it reports `COMPLETED` or `FAILED`. Done when you have read `result.status`: `success`, `partial` (the task ran out of steps) or `error`.
4. **Driving the page yourself.** With an `anchor-browser` server connected, call its `anchor_*` tools directly (`anchor_navigate`, `anchor_snapshot`, `anchor_click`, `anchor_type`). They open their own browser on the first call, so the session options and saved logins below belong to rungs 2 and 3. Finish with `anchor_close`.
5. **Anything else in the API.** `list_endpoints`, then `get_endpoint`, then `call_endpoint_read` or `call_endpoint_write`. `search_docs` and `read_doc` answer how-to questions.

## A configured session

`create_session` builds the browser that rungs 2 and 3 run in. Pass the `id` it returns as `sessionId` to `perform_web_task` or `execute_action_index`.

- **The site blocks or challenges the browser.** Turn on `session.proxy.active` (add `country_code` for a geo-fenced site), `browser.captcha_solver.active` and `browser.extra_stealth.active`. Captcha solving and extra stealth work only with the proxy on, so turn them on together. Each one adds cost, so reach for them when a run is blocked. If `create_session` rejects an option, the account's plan lacks it: retry without it and tell the user which option was unavailable.
- **The site needs a login.** Attach an identity, as described next.
- **The user wants to watch or take over.** Share the `live_view_url` that `create_session` returns.

## Logins

An **identity** is a saved login for one site, kept in Anchor's vault. Credentials travel by link, and the conversation stays free of passwords and MFA codes.

- **Reuse a login.** `list_applications`, then `list_application_identities`, then `create_session` with `identities: [{ "id": "<identity id>" }]`.
- **Add a login.** `create_identity` with the site URL, then `create_reauth_link`, and hand the user the link. They sign in on Anchor's page.
- **A login expired.** `reauthenticate_identity`. If it reports a failed login, send the user a fresh `create_reauth_link`.

## Close

The task is done when every session it opened has ended.

- `end_session` for each `create_session`, on success and on failure.
- `perform_web_task` and `execute_action_index` without a `sessionId` open their own session and leave it running. Take the `sessionId` from the result and end it.
- `anchor_close` for a browser the `anchor_*` tools opened.
- A session the user supplied, or asked to keep, stays open.

## Report

Report the run as it happened: the `result.status`, the data the task returned, and any option that was unavailable. A `partial` or `error` result is reported as one, with only the data that came back.

Purchases and payments run only when the user asked for exactly that.

Tools missing? Connect the server at `https://api.anchorbrowser.io/v1/mcp` in the client's MCP settings. Docs: https://docs.anchorbrowser.io/advanced/mcp
