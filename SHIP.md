# Shipping Aglitica

A merge to `main` ships by itself as far as a private candidate. Players only see a new version after the owner approves it.
The steps are in `.aglit/pipelines.yaml`; each one is `bash tools/ship/ship.sh <step>`.

| Step | What it does |
| --- | --- |
| Check | Refuses any commit that is not on `main` in our own repository, then checks the commit's files and plays it together. |
| Package | Packs the game for Production once, refuses server files that could start code, and plays the package. |
| Private candidate | Copies the package to the Production computer, plays it there and makes it the private candidate. |
| Public | Waits for the owner. Backs up saves, switches players over, and goes back by itself if the new version is unhealthy. |

There are only two places the game runs: Dev and Production. Nothing goes to Staging. No outside services are used.

## Settings

Which computer hosts Production, and how to reach it, is not in Git. It lives in `.aglit/ship.env` on the controller,
which Git ignores. Copy `tools/ship/ship.env.example` and fill it in. Lines are `KEY=value` and are never run as code.
Set `HOST=local` when the controller is the Production computer; otherwise the steps reach it over SSH with a known host key.
Leave `PREPARE` empty to rehearse. The candidate step then plays the package there without installing it.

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
