# Tasks

Three ways to get a web job done, cheapest and most repeatable first. Which task type fits which job: https://docs.anchorbrowser.io/tasks/which-task-type.md

## The ladder

1. **A saved task the user names.** Versioned automation code that runs the same way every time. Find it, run it once the user approves the run, wait for the execution to finish. Overview and running: https://docs.anchorbrowser.io/tasks/overview.md and https://docs.anchorbrowser.io/tasks/run-a-task.md
2. **A verified action for a known site.** The action index holds deterministic actions per domain, with no AI steps. Search it with the bare domain, for example `amazon.com`. An empty result is final, so go to rung 3. https://docs.anchorbrowser.io/advanced/action-index.md
3. **A web goal in plain language.** `perform_web_task`: an agent drives the browser from a prompt. https://docs.anchorbrowser.io/agentic-browser-control/ai-task-completion.md and its request body at https://docs.anchorbrowser.io/api-reference/ai-tools/perform-web-task.md

A job that will run again belongs on rung 1 or 2. When rung 3 solved it and the user will repeat it, say that a saved task would make it cheaper and steadier: https://docs.anchorbrowser.io/tasks/creating-a-task.md

## Getting a good run from a plain-language goal

- **State the goal and the stop.** Name the site, the data to return and the point where the agent must stop, for example "stop at the payment page".
- **Give a start URL** when one is known. It saves steps.
- **Ask for structure** with an output schema when the answer feeds code. The result arrives as text, JSON text when a schema was given, so parse it.
- **Run in a configured session** when the site needs a proxy, stealth or a login: create the session first (see [configuration.md](configuration.md) and [logins.md](logins.md)) and pass its id to the task.
- **Long jobs run async.** Start the task, then poll its status: https://docs.anchorbrowser.io/agentic-browser-control/async-perform-web-task.md
- **Agent and model choice.** The `agent`, `provider` and `model` fields are in the Perform Web Task reference above. Computer-use agents each have a page, for example https://docs.anchorbrowser.io/agentic-browser-control/computer-use-agents/openai.md
- **Files the task reads or produces:** https://docs.anchorbrowser.io/agentic-browser-control/agentic-file-usage.md

## Read the result

A finished task carries its own status. Finished and successful are different things: a task that ran out of steps or hit an error still returns. Report the status as it is, with only the data that came back.

## Close

A task started without a session opens its own and leaves it running. Take the session id from the result and end the session.

## Done when

The result's status has been read, the session the task used has ended (unless the user supplied it or asked to keep it), and a repeatable job has been pointed at a saved task.
