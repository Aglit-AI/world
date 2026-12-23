# Live replies for the hosted game

The characters can answer in their own words through Apple's on-device model. The model only runs on a Mac with macOS 26 or later and Apple Intelligence turned on. The hosted game runs in a Linux virtual machine, which has no model. So the Mac runs a small reply service and the game server asks it.

Without the reply service, nothing is lost: "Say something…" is simply not offered, and every character keeps to their written lines. If the service stops in the middle of a conversation, the open talk box shows a written line marked "written line" and the game carries on.

## On the host Mac

1. Make one random token of at least 24 characters, for example `openssl rand -hex 24`. Keep it in the Mac's Keychain or a file only the hosting account can read. Never put it in the repository.
2. Start the service from a checkout of the game (not the packed release; the packed release does not contain this folder):

   ```
   AGLIT_VOICE_TOKEN=<token> node server/voice/_mac/service.mjs --host <address the VM reaches> --port 8790
   ```

   - `--host` must be the one address the virtual machine can reach: the Mac's side of the VM's private network, or `127.0.0.1` if the VM reaches the Mac through a forwarded port. Never `0.0.0.0`, never a tailnet or public address.
   - The first run builds a small helper with `swiftc` into `~/Library/Caches/AglitWorld/voice/`. That needs the Xcode command line tools.
   - It answers one question at a time, keeps nothing, and logs only its own state ("starting", "ready", why it is not live). It never logs what players write.
3. Keep it running with a LaunchAgent for the hosting account if wanted. Do not use Tailscale Serve or Funnel for it.

Check it from the Mac: `curl -H "Authorization: Bearer <token>" http://<address>:8790/status` should answer `{"live":true,...}`. A wrong token gets 401.

## On the game server (the VM)

Set two environment values before starting the hosted server:

```
AGLIT_VOICE_URL=http://<Mac address>:8790
AGLIT_VOICE_TOKEN=<the same token>
```

With both set, `server/hosted.mjs` uses the remote engine (`remote.mjs`), which starts no program and talks only to that one address. The token stays on the server; pages never see it. With either value missing, there are no live replies.

## What stays out

- `server/voice/_mac/` (the Apple engine and the helper it builds) is left out of the packed release, because the packer drops names that start with `_`.
- `node server/index.mjs --voice` runs the Apple engine directly for local play on a Mac. It is refused together with `--lan` or `--host`.
- Limits on the game server: text length, turns per conversation and questions per minute per player, an exact Origin check, and replies that drift out of character end as "refused" and fall back to a written line.
