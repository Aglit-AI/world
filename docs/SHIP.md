# Shipping World

The **World** pipeline tracks `Aglit-AI/world` on `main`. Merges prepare a private candidate at lower CPU priority.
Public requires manual approval for each revision. An explicit controller hold still stops progression.
The steps are in `.aglit/pipelines.yaml`; each one is `bash packages/web/tools/ship/ship.sh <step>`.

Track the game by its World commit. Desktop, mobile, Web and API releases run independently.
The controller can be shared, so check its available disk space if a run cannot start.
Check admits a commit from main. Later merges queue while that release finishes.
Check records the deployed revision. Public verifies the game still matches it before preparation and after backup. Later merges do not change this baseline.
On a local Mac the checked package is a private APFS directory. Candidate and Public verify each independent clone against the same SHA-256 tree digest. Remote deliveries still use tar archives.
A retry skips the switch if that version is healthy. Guest play can ship independently of sign-in.

| Step | What it does |
| --- | --- |
| Check | Refuses any commit that is not on `main` in our own repository, then checks the commit's files and plays it together. |
| Package | Packs the game for Production once, refuses server files that could start code, and plays the package. |
| Private candidate | Copies the package to the Production computer, plays it there and makes it the private candidate. |
| Public | Checks for open game connections, verifies a fresh save snapshot, checks again and rolls back if the new version is unhealthy. |

Dev and Production run the game. The existing public address Worker serves versioned client files before proxying dynamic traffic.

## Client delivery

Package builds the static export offline. For a public release, Public reconstructs the export from the verified server package and includes the previous live client for active tabs. Before touching players it checks the existing Worker and required secret bindings and runs a Wrangler dry run. It retains the manual approval, idle checks, backup proof and server health check. Only then does Public send the Worker bundle and dedicated static directory to Cloudflare. A receipt requires matching public HTML, immutable module bytes and a healthy game. Retry the same release after an upload failure. The healthy game will stay running.

On the controller use the existing managed credential launcher by setting `CDN_AUTH_HELPER` in the ignored `.aglit/ship.env` to the absolute path of the trusted Node helper. Alternatively supply `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` through the controller environment or point `CDN_ENV` at an existing private settings file outside the checkout. Only those two fields are read. Use `WRANGLER_BIN` for the installed executable if it is outside PATH. Keep all values private. Never copy a shared environment file into World. The checked-in example contains no credentials.

For a separate credential device, set `CDN_PAIRED=1` in the controller’s private `.aglit/ship.env` for registered Public runs. A single approved command can also use `AGLITICA_CDN_PAIRED=1`. For each pending step run `bash packages/web/tools/ship/paired-cdn.sh CONTROLLER RELEASE_DIRECTORY COMMIT preflight` and later `publish` on the credential device from that exact release archive. Supply `AGLITICA_CDN_AUTH_HELPER` and the installed `WRANGLER_BIN` there. Only public assets travel to that device. Public checks the matching response for each operation and verifies the live result independently. A timeout does not authorize a switch.

A manually approved rollback after two releases repacks the preceding client and verifies the game revision before republishing. For the first migration there is no preceding static package. Restore the preceding Worker version under the same approved recovery procedure first. Retain the last two live packages on the controller.

## Settings

Check can run in a clean checkout of Aglit-AI/world over SSH or HTTPS without private settings. The former
aglit-demo SSH origin is also recognized, but its commit must be on the current world repository's main branch.
An existing settings file still pins the exact origin. An explicit AGLITICA_SHIP_ENV must point to a file.
Package and all subsequent steps still require private settings.

Which computer hosts Production, and how to reach it, is not in Git. It lives in `.aglit/ship.env` on the controller,
which Git ignores. Copy `packages/web/tools/ship/ship.env.example` and fill it in. Lines are `KEY=value` and are never run as code.
Set `HOST=local` when the controller is the Production computer; otherwise the steps reach it over SSH with a known host key.
Leave `PREPARE` empty to rehearse. The candidate step then plays the package there without installing it.

## Scheduling a switch

The macOS installer restarts a single game process. Approve Public during a quiet window.
HEALTH must check the game directly at http://127.0.0.1:PORT/health. Public samples that
listener for five seconds before the backup and again before activation. A connected player,
an open HTTP connection or an unreadable listener stops the switch. Retry Public when quiet.
A connection can still arrive after the last sample. The restart can briefly interrupt new
requests. Emergency rollback remains available even during traffic.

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

On the public Mac installation the game cannot open internet connections. Install the reviewed
`server/voice/_mac/service.mjs` from the same revision in the existing authenticated loopback service
before promoting World. That component is outside the game package. Keep the previous version until
sign-in and live replies are verified. It accepts only the World exchange and session check operations
from the local game, separately from the model queue. It connects directly to the production Console
over TLS, without forwarding the local service credential or any player cookies. Do not open a new
listener or relax the game sandbox. Remote model hosts and Dev do not handle these requests.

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

Use one registered controller and checkout for World. Keep the production settings in the controller’s
private `.aglit/ship.env`. Check the registered origin and branch before enabling polling. Do not register
another spelling of the same repository to recover a failed step. Check the failed command on the original run.

## Unattended backup

The host’s `BACKUP` command receives `{version}` and a unique `{nonce}` on each attempt. It must exit successfully
and print exactly `world-backup VERSION NONCE SHA256` after validating a fresh SQLite snapshot.
The receipt is kept with the run. A scheduled copy, a message or an earlier receipt cannot satisfy the step.

`packages/web/tools/ship/backup.sh` takes the database, private archive directory, version and nonce. Use a reviewed host-installed
copy under the service identity with fixed database and archive paths. The controller should only be able to supply
the version and nonce. Never grant it a general shell as the service identity. Keep the archive outside served content.
The helper opens the live database read-only, copies it through SQLite, checks integrity and the save tables, then
hashes the private copy. Monitor archive space alongside the existing scheduled backups.

## By hand

```sh
bash packages/web/tools/ship/ship.sh check COMMIT       # then package, candidate with the same commit
bash packages/web/tools/ship/ship.sh public COMMIT      # recovery only, after the exact candidate succeeded
bash packages/web/tools/ship/ship.sh rollback           # go back to the version before
bash packages/web/tools/ship/ship.sh status             # what Production is serving
```

## Optional error reports

Settings offers separate switches for error reports and city counts. Both start off. Reports are limited to the public game origin. In the World (Physical) GA4 property, use an Exploration with Event name and Event count. For breakdowns, register these event-scoped custom dimensions before collecting reports.

| Event parameter | Meaning |
| --- | --- |
| game_release | First 12 characters of the client asset fingerprint |
| game_client | Browser family, including iphone_chrome and iphone_safari |
| game_phase | Stage of play or background state |
| game_error | Error category and game source line or a fixed fallback |

Filter for `exception`, `graphics_lost` and `play_interrupted`. Match the fingerprint to the deployed client before checking the source line. A tab that disappears can only report an interruption on a later load if its session marker survives. This event alone cannot identify a crash or prove a memory issue. Browser content blockers may prevent reports. The game omits raw error messages, stacks, links, player identifiers, coordinates and chat from error reports.
