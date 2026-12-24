# Shipping Dwamptopia

The **World** pipeline tracks `Aglit-AI/world` on `main`. Each merge ships by itself as far as a private candidate.
Players only see a new version after the owner approves it.
The steps are in `.aglit/pipelines.yaml`; each one is `bash tools/ship/ship.sh <step>`.

Track the game by its World commit. Desktop, mobile, Web and API releases run independently.
The controller can be shared, so check its available disk space if a run cannot start.
For an approved release, use the Public step for that candidate. It runs the save backup before
switching players and stops if the backup fails. Guest play can ship independently of sign-in.

| Step | What it does |
| --- | --- |
| Check | Refuses any commit that is not on `main` in our own repository, then checks the commit's files and plays it together. |
| Package | Packs the game for Production once, refuses server files that could start code, and plays the package. |
| Private candidate | Copies the package to the Production computer, plays it there and makes it the private candidate. |
| Public | Waits for the owner. Backs up saves, switches players over, and goes back by itself if the new version is unhealthy. |

There are only two places the game runs: Dev and Production. Nothing goes to Staging. No outside services are used.

## Settings

Check can run in a clean checkout of Aglit-AI/world over SSH or HTTPS without private settings. The former
aglit-demo SSH origin is also recognized, but its commit must be on the current world repository's main branch.
An existing settings file still pins the exact origin. An explicit AGLITICA_SHIP_ENV must point to a file.
Package and all subsequent steps still require private settings.

Which computer hosts Production, and how to reach it, is not in Git. It lives in `.aglit/ship.env` on the controller,
which Git ignores. Copy `tools/ship/ship.env.example` and fill it in. Lines are `KEY=value` and are never run as code.
Set `HOST=local` when the controller is the Production computer; otherwise the steps reach it over SSH with a known host key.
Leave `PREPARE` empty to rehearse. The candidate step then plays the package there without installing it.

## Signing in

`server/auth.mjs` signs players in with the Aglit login service. It is on only when the packed `server/hosted.json` says so, and
the server does not start when these settings do not fit together. No address is ever taken from a request.

| In `server/hosted.json` | From `tools/pack-release.mjs` | Production value |
| --- | --- | --- |
| `origin` | `--origin` | the game's exact public `https://` origin, no path and no `/` at the end |
| `login` | `--login`, which the pipeline takes from `LOGIN` in `.aglit/ship.env` | the login service's exact Production `https://` origin; no default, never the Dev address |
| `public` | `--public` | `true` |
| `environment` | `--environment` | `production` (required for a public server with sign-in) |
| `forwarded` | `--forwarded` | `true`, so limits count per visitor |
| `preview` | leave out `--preview` | `false` |
| `devLogin` | cannot be packed | absent; it is for the private Dev server only |

The server also needs `AGLIT_DATA_DIR`, the folder with the saves. Sign-in needs no secret of its own.

- The login service must know the game as target `world` and send players back to exactly `<origin>/auth/callback`.
- Without `LOGIN` the release opens with guest play only: the public server refuses every `/auth/*` path and the title shows no
  sign-in buttons. Dev and private servers refuse everything that comes from the internet.
- When an account is closed while it plays, that browser gets no shared world and no saves on the server until the session would have
  ended (at most 12 hours) or an account in good order signs in there. Playing alone still works, and other browsers are not affected.
- Accounts are checked again every five minutes. A session lasts at most 12 hours, whatever happens.
- A release or restart ends no session. The save database keeps the hash of each session's cookie, the player id, the end and the
  login service's check, encrypted with a key that only the player's cookie gives, so a copy or backup opens nothing. After a
  restart nobody counts as signed in until the login service has confirmed them; while it cannot be reached they play as a guest.
  Whoever controls the running server can still read live sessions.

Check it with `node --test server/auth.test.mjs` (Dev) and `node server/authcheck.mjs` (Production, with a pretend login service).

## Register

On the controller, clone our repository, write `.aglit/ship.env`, and run the repository poller for `main` from the Aglit
pipeline app with `--repository <that checkout> --branch main`. A merge to `main` then starts a run.

## By hand

```sh
bash tools/ship/ship.sh check COMMIT       # then package, candidate with the same commit
aglit pipelines promote <run> --to public --source COMMIT   # the owner's approval for Public
bash tools/ship/ship.sh rollback           # go back to the version before
bash tools/ship/ship.sh status             # what Production is serving
```
