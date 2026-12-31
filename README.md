# World

Explore real cities, oceans and space, or enter Dwamptopia for the original island adventure. The browser client uses JavaScript modules and three.js directly.

## Where to work

| Task | Start here |
| --- | --- |
| Change gameplay, characters or buildings | [Web source map](packages/web/src/README.md) |
| Change the page or its assets | [Web client](packages/web) |
| Work on iOS or Android | [Mobile](packages/mobile) |
| Work on macOS or Windows | [Desktop](packages/desktop) |
| Change multiplayer, accounts or saves | [Server](packages/server) |
| Change the public address or edge routing | [Infrastructure](packages/infra) |
| Open the shared iOS and macOS Xcode project | [Apple](packages/apple) |
| Set versions, build, sign or upload apps | [Native release pipelines](packages/native) |
| Find a design or workflow | [Guides](docs) and [agent instructions](AGENTS.md) |

Run `npm start` at the repository root, then open http://127.0.0.1:8080/. Run `npm run check` for the game data, systems, hunts and module checks. Neither command requires an install step.

World follows the browser’s preferred supported language. See [Localizing World](docs/LOCALIZATION.md) to add messages, translate game content and review coverage.

### Optional local developer chat

On a trusted development Mac with `~/.local/bin/aglit-staging` signed in, put
`{"port":8801,"employee":"YOUR_EMPLOYEE_ID"}` in `~/.config/world/aglit.json` outside the checkout.
Start `node packages/web/tools/dev-server.mjs --origin http://localhost:8801 --port 8801` and open that exact origin.
Use a trusted checkout. Local game code can submit work to that employee with your CLI access.

In chat, type `@aglit Fix the doorway in front of me`. Each send starts a private chat with the
request, game location, city and district when available, camera coordinates and direction, and Dev revision.
Dev also sends a JPEG of the game canvas only (up to 640×384). If no frame is ready within
350 ms, the request still goes through. The bridge gives the agent a temporary local image path.
The image may be processed by the agent's model. Keep private information out of the game view.
Visible assistant messages appear in the game, with the last one marked as the final reply.
Leaving the conversation stops the display. Work already sent can continue in Aglit.
Remove the configuration and restart the server to disable the integration.
The static server and hosted servers never run the CLI for a visitor.

On https://world.dev.aglit.ai only, the Dev host can opt all visitors,
including guests, into real Staging requests. Put dev-visitors in
world-agent-access.txt inside the private Dev data directory. Only enable
this with a trusted Dev audience. Remove the file to disable the relay.
The destination stays fixed and the CLI runs on the Dev host.
No browser connection to localhost is needed. World control methods remain local to the host.
Dev hot-swaps supported drawings automatically. Changed halls, facade batches
and street tiles sparkle briefly unless reduced motion is on. Use ?hmr=1 for
pause and reload controls. Simulation changes require Apply update.

### Agent controls for local World development

With local developer chat enabled on port 8801, run `node packages/web/tools/world-control.mjs new`
in this checkout on the server computer. Add latitude and longitude as two arguments
to start in a specific area. Open the returned private URL, including the fragment,
in a separate Chrome tab. Keep the ID private. Each tab controls only its own
credentialless Solo guest. Never reuse an active player's tab. A refresh or server
restart may require reopening the original URL. Close your preview when finished.

Use the ID from that command in place of ID below. The page offers the same commands
with a `world_` prefix via WebMCP when supported. For a local HTTP MCP client use the
returned endpoint and the ID as its bearer token. Browser-origin requests to that
endpoint are refused. Use the CLI when browser tool registration is unavailable.

```sh
node packages/web/tools/world-control.mjs ID list
node packages/web/tools/world-control.mjs ID get_player_state
node packages/web/tools/world-control.mjs ID start_play
node packages/web/tools/world-control.mjs ID look_at '{"heading":90,"pitch":10}'
node packages/web/tools/world-control.mjs ID get_visible_objects '{"radius":60}'
node packages/web/tools/world-control.mjs ID capture_view '{}' /tmp/world-review.jpg
node packages/web/tools/world-control.mjs ID send_message '{"message":"Checking this entrance"}'
node packages/web/tools/world-control.mjs ID get_chat_history
```

Wait for the title before pressing Play and for play mode before moving.
Use `teleport` with numeric `x` and `z` from the current map in metres, optionally
`heading` clockwise from north. For distant sites open a new guest with latitude
and longitude. `interact` needs the exact current `focus.id`. Inspect the resulting
state and image. Frustum candidates can be hidden behind walls. The image is the
rendered game canvas. Use a browser screenshot for the HUD. Confirm the loaded
revision against /health before reporting changes. Never confirm terms for a user.

Messages stay in this preview. Only an explicit local CLI call with a leading
`@aglit` and a trailing `--dispatch` sends a new work request with this guest's
camera and location to Staging. Use it only for work the user requested. Do not
chain requests automatically. Read the final answer with `get_chat_history`.
No tool here sends to multiplayer chat.

## Controls

| Action | Keys |
| --- | --- |
| Move, sprint or dash | `W` `A` `S` `D`, `Shift` |
| Attack, charged attack | Left click, hold left click |
| Skill, ultimate | `E`, `Q` |
| Jump, glide | `Space`, `Space` again in the air |
| Lock on, switch hero | `T`, `1` to `4` |
| Map, character, bag, quests | `M`, `C`, `B`, `J` |
| Quest travel, hunt book | `L`, `G` |
| Quick building (walls, floors, ramps, roofs) | `U` |

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See the [character guide](docs/CHARACTERS.md#asset-provenance) for model licensing and `packages/web/assets/anime/CREDITS.txt` for the CC0 motion clips, older avatars, scenery and textures.
