---
name: anchorbrowser
description: "Web automation in code with the Anchor Browser TypeScript SDK (`anchorbrowser` on npm). Use when a script should drive a cloud browser: run a web task from a prompt, fetch or screenshot a page, control a session with Playwright, or work inside a saved login."
---

# Anchor Browser TypeScript SDK

Write the code and **run** it. Every snippet here was run against `anchorbrowser` 1.0.0.

A session is one isolated cloud browser, and it bills until it ends. So every script has the same shape: create or receive a session, do the work, **end** the session in `finally`.

## Setup

1. Key. The SDK reads `ANCHORBROWSER_API_KEY` from the environment. Check it without printing it:

   ```bash
   [ -n "${ANCHORBROWSER_API_KEY:-}" ] && echo "key is set" || echo "key is missing"
   ```

   A missing key is the user's to supply, from [app.anchorbrowser.io/api-keys](https://app.anchorbrowser.io/api-keys).

2. Install: `npm i anchorbrowser`. Playwright comes with it.
3. Run: save the script as `task.mts` and run `npx tsx task.mts`. The `.mts` extension gives top-level `await`.

Calls return the response body and throw on an HTTP error, with the status and message, for example `404 Task not found`. The published types are looser than the responses, which is why some snippets use `!` or a cast.

## Pick an API

Take the first rung that fits.

1. **A web goal in plain language.** `agentTask`.
2. **One page, one call.** `Tools.fetchWebpage`, `Tools.screenshotWebpage`, `Tools.createPagePdf`.
3. **Step-by-step control.** `createBrowser`, then Playwright.
4. **A web goal in a browser you configure** (proxy, captcha solving, a saved login). `Sessions.createSession`, then `Tools.performWebTask` in that session.
5. **A saved task.** `Tasks.runTask`.

## 1. Web goal

```ts
import { agentTask, Sessions } from 'anchorbrowser';

const run = await agentTask('Return the top 5 story titles.', {
  taskOptions: {
    url: 'https://news.ycombinator.com',
    outputSchema: {
      type: 'object',
      properties: { titles: { type: 'array', items: { type: 'string' } } },
      required: ['titles'],
    },
  },
});
const { status, result, sessionId } = run as unknown as { status: string; result: string; sessionId: string };
try {
  if (status !== 'success') throw new Error(`task ended ${status}: ${result}`);
  console.log(JSON.parse(result));
} finally {
  await Sessions.deleteSession({ path: { session_id: sessionId } });
}
```

`result` is a string. With an `outputSchema` it is JSON text, so parse it. `status` is `success` when the task finished; any other value is reported as it is. `agentTask` leaves its session running: end it with the `sessionId` it returns.

## 2. One page, one call

```ts
import { Tools } from 'anchorbrowser';
import { writeFile } from 'node:fs/promises';

const html = await Tools.fetchWebpage({ body: { url: 'https://example.com' } });
const png = await Tools.screenshotWebpage({ body: { url: 'https://example.com' } });
const pdf = await Tools.createPagePdf({ body: { url: 'https://example.com' } });
await writeFile('page.png', Buffer.from(await (png as Blob).arrayBuffer()));
```

`fetchWebpage` returns the page as a string. The other two return a `Blob`.

## 3. Step-by-step control

```ts
import { createBrowser, Sessions } from 'anchorbrowser';

const { browser, session } = await createBrowser();
try {
  const page = browser.contexts()[0].pages()[0];
  await page.goto('https://example.com');
  console.log(await page.title());
} finally {
  await browser.close();
  await Sessions.deleteSession({ path: { session_id: session.data!.id! } });
}
```

`createBrowser` takes the same options as `Sessions.createSession`, as `sessionOptions`. The context and first page already exist, so reuse them.

## 4. Web goal in a configured session

```ts
import { Sessions, Tools } from 'anchorbrowser';

const session = await Sessions.createSession({
  body: {
    session: { proxy: { active: true, type: 'anchor_proxy', country_code: 'us' } },
    browser: { captcha_solver: { active: true } },
  },
});
const sessionId = session.data!.id!;
try {
  const task = await Tools.performWebTask({
    query: { sessionId },
    body: { prompt: 'Return the top 5 story titles.', url: 'https://news.ycombinator.com' },
  });
  const { status, result } = task as unknown as { status: string; result: string };
  console.log(status, result);
} finally {
  await Sessions.deleteSession({ path: { session_id: sessionId } });
}
```

- **The site blocks the browser.** The proxy and `captcha_solver` above. Captcha solving needs the proxy on. Each adds cost, so add them when a run is blocked.
- **The site needs a login.** An identity is a saved login for one site. Find one with `Applications.listApplications()` and `Applications.listApplicationIdentities({ path: { applicationId } })`, then pass `identities: [{ id }]` in the `createSession` body. The session starts signed in.
- **Structured output.** `output_schema` in the `performWebTask` body, a JSON schema as in section 1.

`performWebTask` without a `sessionId` opens its own session and leaves it running. Take `sessionId` from the response and end it.

## 5. Saved task

```ts
import { Tasks } from 'anchorbrowser';

const run = await Tasks.runTask({
  path: { taskId: '<task-id>' },
  body: { input_params: { query: 'engineer' } },
});
```

An unknown id throws `404 Task not found`.

## Done

The script ran, every session it opened has ended, and the answer reports the real `status` with only the data that came back. Purchases and payments run only when the user asked for exactly that.

Docs: [SDK reference](https://docs.anchorbrowser.io/sdk-reference/overview). Source: [AnchorBrowser-SDK-Typescript](https://github.com/anchorbrowser/AnchorBrowser-SDK-Typescript).
