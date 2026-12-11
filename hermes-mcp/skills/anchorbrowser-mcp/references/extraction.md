# One page, one call

When the job is a single page (its content, a screenshot, a PDF), one tool call returns it.

| Need | Use | Docs |
| --- | --- | --- |
| The rendered page of a site that blocks plain HTTP | Web Unlocker (`POST /v1/tools/fetch/webpage`) | https://docs.anchorbrowser.io/advanced/web-unlocker.md |
| A screenshot of a URL | Screenshot Webpage | https://docs.anchorbrowser.io/tools/screenshot-webpage.md |
| A PDF of a URL | Get Page PDF | https://docs.anchorbrowser.io/api-reference/tools/get-page-pdf.md |
| Run a snippet of browser code and return its output | Execute Code Snippet | https://docs.anchorbrowser.io/tools/execute-code-snippet.md |

## When to leave this path

- The page needs clicks, typing or scrolling before the data appears: a web task (see [tasks.md](tasks.md)).
- The page sits behind a login: a session with an identity (see [logins.md](logins.md)).
- Many pages from one site, with state kept between them: one session driven step by step, so the site sees one visitor.

## Files

- Downloads a session makes: https://docs.anchorbrowser.io/advanced/file-download.md
- Uploading a file into a page: https://docs.anchorbrowser.io/advanced/file-upload.md

## Done when

The content or file is in hand and its source URL is reported with it. An empty or challenge page is reported as one, and the next step is [blocked.md](blocked.md).
