# Signing in from the phone apps

Google (and Apple on the web) refuse to sign in inside an embedded web view. The apps therefore
send the sign-in to the phone's own sign-in browser and bring the result back. Until the server
part below exists, "Continue local" works as before and nothing else changes.

## The path

1. In the game the player presses Google. The page navigates to `/auth/login?provider=google`.
2. The shell stops that navigation and opens the same address in the system sign-in browser,
   adding two values:
   - `app=ios` or `app=android`
   - `challenge=<base64url SHA-256 of a random verifier>` (PKCE, S256)

   iOS uses `ASWebAuthenticationSession`; Android uses a Custom Tab, or the browser when no
   Custom Tab provider exists. The verifier never leaves the phone at this point.
3. The server runs the normal Google sign-in. When it sees `app=`, instead of setting the cookie
   in that browser it keeps the challenge with a one-time code (valid about two minutes, single
   use) and redirects to

   `ai.aglit.aglitica://auth?code=<one-time code>`

   On error it redirects to `ai.aglit.aglitica://auth?error=<short word>`.
4. The shell receives that address, then from inside the web view POSTs to the game:

   `POST /auth/app` with form body `code=<code>&verifier=<verifier>`

   The server checks `base64url(SHA-256(verifier)) == challenge` for that code, deletes the code,
   and answers with the same http-only session cookie `/auth/login` normally sets, then a
   redirect to `/`. Because the request is made by the web view, the cookie lands in the web
   view's own store and the game's `/auth/status` sees the player as signed in.

Why the PKCE step: the custom scheme could be claimed by another app on the phone. A stolen code
is useless without the verifier, which only the shell that started the sign-in holds.

## What exists now

- Both shells do steps 2 and 4 (`GameViewController.swift`, `MainActivity.java`). The Android
  verifier is kept in private preferences so it survives the app being stopped while the
  browser is open.
- Android declares the `ai.aglit.aglitica://auth` intent filter; iOS needs no registration for
  `ASWebAuthenticationSession`.

## What the server still needs (filed under Requests in TEAMS.md)

- `/auth/login`: accept `app` and `challenge`; when present, end with the redirect in step 3.
- `POST /auth/app`: the exchange in step 4.
- Apple sign-in, if offered in the apps, follows the same path with `provider=apple`.

Nothing is registered with Google or Apple for this. The custom scheme is not a Google OAuth
redirect: Google still returns to the server's existing web callback, and only the server's
final redirect uses the app scheme.
