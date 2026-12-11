# Logins

An **identity** is a saved login for one site, kept in Anchor's vault. An **application** is the site, and it groups that site's identities. A session created with an identity starts signed in. How it works, end to end: https://docs.anchorbrowser.io/essentials/managed-authentication.md

Credentials travel by link. The user signs in on Anchor's page, so the conversation and the code stay free of passwords and MFA codes.

## Pick the case

1. **A login for this site already exists.** List applications, list that application's identities, and pass the identity when creating the session: `identities: [{ "id": "<identity id>" }]`. Applications and identities: https://docs.anchorbrowser.io/essentials/applications.md
2. **No login yet, and the account is the user's own.** Create an identity for the site URL without credentials, create a sign-in link for it, and hand the user the link. Done when the identity's status is ready.
3. **Many end users each connect their own account.** One application, one sign-in link per person: https://docs.anchorbrowser.io/essentials/authenticated-applications.md and https://docs.anchorbrowser.io/essentials/omniconnect.md
4. **The site signed the identity out.** Reauthenticate it. If that reports a failed login, send the user a fresh sign-in link.

## Second factors

- Authenticator apps and passkeys: https://docs.anchorbrowser.io/advanced/mfa.md
- Codes sent by email: https://docs.anchorbrowser.io/advanced/email-otp.md
- A step only a person can do during a task: https://docs.anchorbrowser.io/agentic-browser-control/human-in-the-loop.md

## Secrets inside a task

A value the agent must type but should never see, such as a card number the user supplied for a purchase they asked for: https://docs.anchorbrowser.io/agentic-browser-control/secret-values.md

## Tool and method names

Over MCP: `list_applications`, `list_application_identities`, `create_identity`, `create_reauth_link`, `create_identity_link`, `reauthenticate_identity`, `get_identity`. Each tool's description carries its inputs. In code: see [sdk.md](sdk.md).

## Done when

The session opened signed in, or the user holds a sign-in link and knows what it is for. An identity status of `failed` is reported as failed.
