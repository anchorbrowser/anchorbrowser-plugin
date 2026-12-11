---
name: anchorbrowser-mcp
description: Cloud browser work with Anchor Browser, through its MCP tools, SDKs or REST API. Use when a task needs a real browser, a site blocks automation, a login is needed, a page must be fetched or captured, or the user asks how to configure Anchor for a site.
---

# Anchor Browser

Anchor runs real browsers in the cloud. A session is one isolated browser, and it bills until it ends. Every job has the same shape: **look up**, pick the lightest path, configure only as far as the site demands, run, **close**, report.

## Look up, then act

The docs are the source of truth for inputs, defaults and limits. Read the page before you write a request body; this skill carries the judgment that spans pages.

- Any docs page as markdown: add `.md` to its URL, for example `https://docs.anchorbrowser.io/essentials/stealth.md`.
- Find a page: `https://docs.anchorbrowser.io/.well-known/search?q=<query>` returns matching sections. The full index is `https://docs.anchorbrowser.io/llms.txt`.
- An endpoint's exact body: its page under `https://docs.anchorbrowser.io/api-reference/`, for example `api-reference/browser-sessions/start-browser-session.md`.
- With the Anchor MCP tools connected, `search_docs` and `read_doc` do the same lookups, and `list_endpoints` with `get_endpoint` return an endpoint's schema.

## Route

Read the one file that matches the job. Each is short and points at the docs pages it depends on.

| The job | Read |
| --- | --- |
| Which session settings for this site: proxy, stealth, captcha solving, Mac hardware, timeouts | [references/configuration.md](references/configuration.md) |
| A run was blocked, challenged, or came back empty | [references/blocked.md](references/blocked.md) |
| The site needs an account: identities, MFA, sign-in links | [references/logins.md](references/logins.md) |
| A web goal in plain language, structured output, saved tasks, verified site actions | [references/tasks.md](references/tasks.md) |
| One page fetched, captured or printed in a single call | [references/extraction.md](references/extraction.md) |
| Calling Anchor through its MCP tools | [references/mcp.md](references/mcp.md) |
| Calling Anchor from TypeScript or Python code | [references/sdk.md](references/sdk.md) |

## Rules that hold on every path

- **Lightest first.** A default session costs least and is enough for most sites. Add settings when a run shows the site needs them.
- **Close.** The job is done when every session it opened has ended. Calls that start their own session leave it running; the file for your path says how to end it.
- **Read the status.** A run can return with a failed or partial status. Report it as it is, with only the data that came back.
- **Credentials travel by link.** Logins go through identities and sign-in links, so passwords and MFA codes stay out of the conversation.
- **Purchases and payments** run only when the user asked for exactly that.
