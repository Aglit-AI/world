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

## Before a public release: verified app links instead of the scheme

Any app can declare `ai.aglit.aglitica://`, so the scheme only stays safe while PKCE holds.
Public builds must return through an `https` address on the game's own site, which the phone
gives only to the app that site names. Steps 1, 2 and 4 stay the same; only the return
address in step 3 changes, to

`https://<game site>/auth/app-return?code=<one-time code>` (or `?error=<short word>`)

and the server accepts only that address, chosen per environment and never taken from the
request.

- **iOS** (16.4 or later): start `ASWebAuthenticationSession` with
  `callback: .https(host: "<game site>", path: "/auth/app-return")`. The app declares
  `webcredentials:<game site>` under Associated Domains, and the site serves
  `/.well-known/apple-app-site-association` listing `<Team ID>.<bundle id>` under
  `webcredentials`. Only that signed app then receives the return.
- **Android**: replace the scheme filter in `MainActivity` with an
  `android:autoVerify="true"` filter for `https://<game site>/auth/app-return`. The site serves
  `/.well-known/assetlinks.json` naming the package and the SHA-256 of the release signing
  certificate. Android verifies it at install time; an unverified build falls back to the
  browser, which shows a plain "return to the app" page instead of handing the code to
  another app.
- Both `.well-known` files are served as `application/json`, with no redirect, from the
  game's own site, and are public by design (they hold no secrets).
- Keep the PKCE verifier step even with app links.
- Remove the `ai.aglit.aglitica://auth` filter and the scheme redirect in the same release.

What the owner provides before this ships: the Apple Team ID and bundle id, the Android
package name and the release signing certificate fingerprint, and the approved game site for
each environment. Nothing new is registered with Google or Apple; Google and Apple still
return to the server's existing web callback.
