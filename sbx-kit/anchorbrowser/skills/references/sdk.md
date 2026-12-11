# Anchor from code

Write the script and **run** it. Method names, options and examples for every call are in the docs; read them there:

- SDK overview and install, both languages: https://docs.anchorbrowser.io/quickstart/use-via-sdk.md
- SDK reference: https://docs.anchorbrowser.io/sdk-reference/overview.md
- Driving a session with Playwright over CDP: https://docs.anchorbrowser.io/quickstart/use-via-code.md
- OS-level mouse, keyboard and clipboard: https://docs.anchorbrowser.io/advanced/os-level-control.md
- Plain REST, any language: https://docs.anchorbrowser.io/quickstart/use-via-api.md

Both SDKs are named `anchorbrowser` (npm and PyPI) and read the key from `ANCHORBROWSER_API_KEY`. Check that it is set without printing it. A missing key is the user's to supply, from https://app.anchorbrowser.io/api-keys.

## What the docs leave to you

These held in runs against `anchorbrowser` 1.0.0 (npm) and 1.0.1 (PyPI).

- **Own the session.** Create it, work in it, end it in `finally`. A script that fails halfway still ends its session.
- **Calls that start their own session leave it running.** `agentTask` and `performWebTask` without a session id both do. Take the session id from the result and end it.
- **A task result is text.** With an output schema it is JSON text, so parse it. Read `status` before using the result.
- **TypeScript:** save the script as `task.mts` and run `npx tsx task.mts`; the `.mts` extension gives top-level `await`. Calls return the response body and throw on an HTTP error. The published types are looser than the responses, so ids need `!` and some results need a cast.

## The shape, in both languages

A web goal inside a configured session. Swap the settings for the rung chosen in [configuration.md](configuration.md), and add `identities` as in [logins.md](logins.md).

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
    body: {
      prompt: 'Return the page title.',
      url: 'https://example.com',
      output_schema: { type: 'object', properties: { title: { type: 'string' } }, required: ['title'] },
    },
  });
  const { status, result } = task as unknown as { status: string; result: string };
  if (status !== 'success') throw new Error(`task ended ${status}: ${result}`);
  console.log(JSON.parse(result));
} finally {
  await Sessions.deleteSession({ path: { session_id: sessionId } });
}
```

```python
import json
from anchorbrowser import Anchorbrowser

anchor = Anchorbrowser()
session = anchor.sessions.create_session(
    session={"proxy": {"active": True, "type": "anchor_proxy", "country_code": "us"}},
    browser={"captcha_solver": {"active": True}},
)
session_id = session.data.id
try:
    task = anchor.tools.perform_web_task(
        session_id=session_id,
        prompt="Return the page title.",
        url="https://example.com",
        output_schema={"type": "object", "properties": {"title": {"type": "string"}}, "required": ["title"]},
    )
    if task.data.status != "success":
        raise RuntimeError(f"task ended {task.data.status}: {task.data.result}")
    print(json.loads(task.data.result))
finally:
    anchor.sessions.delete_session(session_id)
```

## Done when

The script ran, every session it opened has ended, and the answer reports the real status with only the data that came back.
