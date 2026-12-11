# A run was blocked

A bot wall, a login wall and a stuck agent look alike in a failed result and need different fixes. Name the cause before changing anything. The docs procedure this follows: "Find out why you were blocked" in https://docs.anchorbrowser.io/use-cases/bot-detection.md

## Steps

1. **Watch the run.** Open the session's `live_view_url` while it runs, or play the recording afterwards. Recording is on by default: https://docs.anchorbrowser.io/essentials/recording.md. Done when you have seen the page where the site stopped the browser.
2. **Name the cause.** One of:
   - **Bot wall**: a challenge page, a captcha that never clears, an "access denied" or "unusual traffic" page.
   - **Login wall**: the site wants an account. That is the site's rule, so go to [logins.md](logins.md).
   - **Stuck agent**: the page loaded and the agent ran out of steps or took a wrong turn. Go to [tasks.md](tasks.md).
   - **Wrong region**: the site serves a different page, price or refusal for the session's country. Set `country_code` as in [configuration.md](configuration.md).
3. **Run it three times** on the current settings. A site can open on one visit and wall the next. Done when you know whether the block repeats.
4. **Move up one rung** of the ladder in [configuration.md](configuration.md), then repeat from step 1. One rung at a time, so the fix is the cheapest one that works.

## Specific walls

- **A captcha appears and stays.** Check that captcha solving is on and that the session has an active proxy or a browser profile. Solver behaviour and captcha events: https://docs.anchorbrowser.io/advanced/captcha-solving.md
- **A login or sign-up wall on a site that is public in a normal browser.** Session warm-up, under "Session warm-up" in https://docs.anchorbrowser.io/essentials/stealth.md
- **Only one page is needed and sessions keep failing.** Web Unlocker returns the rendered page in one call: see [extraction.md](extraction.md).
- **An error from the API instead of a page.** Status codes and their meaning: https://docs.anchorbrowser.io/errors.md

## Report

Say what the browser saw, the cause you named, which rungs were tried and how many runs each got. A site that still blocks the top rung is reported as blocked.
