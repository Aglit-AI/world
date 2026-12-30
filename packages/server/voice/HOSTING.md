# Live replies: the local game and the hosted game

Characters answer in their own words through Apple's on-device model. It costs nothing, needs no account and only runs on a Mac with macOS 26 or later and Apple Intelligence turned on.

Without it nothing breaks. "Say something" is always there, the prepared questions have written answers, and of anything else the character says that they did not catch it. A small note says that live replies are resting. Wishes in the wardrobe are then read by the word list.

## The local game

Nothing to set up. `tools/dev-server.mjs --origin http://localhost:<port>` starts the model by itself, for pages of this computer only. `/health` shows it:

```
"voice": { "live": true, "why": "", "waiting": 0 }
```

When `live` is false, `why` has the exact reason, and so does `/dev/log`:

| why | What to do |
|---|---|
| `Apple's model: appleIntelligenceNotEnabled` | Turn on Apple Intelligence in System Settings |
| `Apple's model: modelNotReady` | The model is still downloading. It is tried again every five minutes |
| `Apple's model: deviceNotEligible` | This Mac cannot run it |
| `Apple's command line tools are not installed` | `xcode-select --install`, then restart the server |
| `the model does not answer: …` | Two answers in a row failed; what macOS said follows. `memory critical; … ModelManagerError 1013` means that the Mac is short of memory and macOS refuses the model: close something large. A trial question every 30 seconds, while somebody asks, turns live replies on again. `lastFailure` keeps the last cause and its time. An older reply service or helper tells no reason: update it |
| `only the local game on this computer has live replies` | The server was started for another address |

`tools/dev.sh` starts the server without the right to run programs, so the model cannot run there. That is on purpose.

## The hosted game

The hosted game runs in a Linux virtual machine, which has no model. A small reply service on the host Mac answers for it.

### 1. On the host Mac

1. Check that Apple Intelligence is on and that `xcode-select -p` prints a folder.
2. Make a token and keep it in a file only the hosting account can read, outside the repository:

   ```
   mkdir -p ~/.aglitica-voice && chmod 700 ~/.aglitica-voice
   (umask 077; openssl rand -hex 24 > ~/.aglitica-voice/token)
   ```

3. Find the Mac's address on the virtual machine's private network. It is the default gateway as the machine sees it: run `ip route | awk '/default/ {print $3}'` inside it. Use `127.0.0.1` instead when the machine reaches the Mac through a forwarded port. Never use `0.0.0.0`, a tailnet address or a public address.
4. Start the service from a checkout of the game (a packed release leaves this folder out):

   ```
   AGLIT_VOICE_TOKEN="$(cat ~/.aglitica-voice/token)" node server/voice/_mac/service.mjs --host <address from step 3> --port 8790
   ```

   The first start builds a small helper into `~/Library/Caches/AglitWorld/voice/`, which takes about a minute. Then it prints `voice: ready`.
5. Check it from inside the virtual machine:

   ```
   curl -H "Authorization: Bearer <token>" http://<address>:8790/status
   ```

   The answer is `{"live":true,"why":""}`. A wrong token gets 401.
6. To keep it running, use a LaunchAgent of the hosting account that runs a script with the command of step 4, with `RunAtLoad` and `KeepAlive`. The account must be signed in. Do not use Tailscale Serve or Funnel for it.

### 2. On the game server

1. Give the server two environment values, the token through the same secret store as its other secrets:

   ```
   AGLIT_VOICE_URL=http://<address>:8790
   AGLIT_VOICE_TOKEN=<the same token>
   ```

   With either one missing there are no live replies.
2. The proxy in front must pass these paths without buffering the answer: `GET /voice/status`, `POST /voice/open`, `/voice/say`, `/voice/end`, `/voice/look`. The answers of `/voice/say` come in parts over up to 140 seconds, 60 of them waiting in line, so its read timeout must be longer than that.
3. Restart the server and open `https://<the game>/voice/status`: `"live": true`. Then talk to Pella and look for "live reply" under the answer.

To turn it off, set `AGLIT_VOICE=off` and restart; the two values above may stay. Every character keeps the "Say something" button and answers with a written line, marked as one. Production stays on `off` until Apple's terms for public use have been reviewed.

## Limits and safety

- Guests can ask NPCs private questions without signing in. Player chat and AI wardrobe changes still require an account.
- NPC questions and conversation starts have no per-minute or hourly quota. The local model handles one reply at a time with up to eight waiting, three per address. Messages allow 200 characters. Requests can wait 60 seconds in line, 60 seconds for the first words and 80 seconds total.
- What a player writes is only text for the model. The helper has no tools, opens no files and uses no network. Nothing players write is logged or kept; a conversation lives in memory for ten minutes at most.
- The page sends ids only (who, hour, weather, place, deeds); the words for them are on the server. An exact Origin check keeps other pages out.
- A reply that falls out of its role is dropped. Remarks unfit for children never reach the model when the character is a child.
- A wish about clothes comes back as known fields and colours only (`wish.mjs`, `cleanLook`).
- `server/voice/_mac/` is not in the packed release: the packer drops names that start with `_`. `node server/index.mjs --voice` is refused together with `--lan` or `--host`.

After a change: `node server/voicecheck.mjs`.
