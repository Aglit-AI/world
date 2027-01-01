<p align="center">
  <a href="https://world.aglit.ai/"><img src="packages/web/assets/world-share.png" width="500" alt="A glowing blue Earth surrounded by golden constellations"></a>
</p>

<h1 align="center">Aglit World</h1>

<p align="center">
  <strong>Aglit World aims to capture Earth as it is, in a 3D world you can explore in your browser.</strong><br>
  Walk real streets, dive into the ocean depths, or look back at Earth from orbit.
</p>

<p align="center">
  <strong><a href="https://world.aglit.ai/">Play now</a></strong> &nbsp; · &nbsp;
  <a href="#explore-world">Screenshots</a> &nbsp; · &nbsp;
  <a href="#how-the-swarm-builds-world">How it’s built</a> &nbsp; · &nbsp;
  <a href="#first-trip">First trip</a> &nbsp; · &nbsp;
  <a href="#controls">Controls</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#license">License</a>
</p>

## Explore World

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/readme/memorial-glade.jpg"><img src="docs/readme/memorial-glade.jpg" width="100%" alt="A player and companion on Memorial Glade with Sather Tower and Doe Library ahead"></a>
      <strong>Start at UC Berkeley</strong><br>
      Cross Memorial Glade toward Sather Tower. Look for squirrels on the lawn and a volleyball game beside the library.
    </td>
    <td width="50%" valign="top">
      <a href="docs/readme/earth-map.jpg"><img src="docs/readme/earth-map.jpg" width="100%" alt="Interactive campus map showing landmarks, search and a list of destinations"></a>
      <strong>Choose your next stop</strong><br>
      Press <kbd>M</kbd> to open the interactive map. Select a nearby landmark, search for a city or pick a dive site.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/readme/great-barrier-reef.jpg"><img src="docs/readme/great-barrier-reef.jpg" width="100%" alt="A yellow submarine and diver among reef fish and branching corals off Cairns"></a>
      <strong>Dive the Great Barrier Reef</strong><br>
      Head to Cairns and take a submarine below the waves. Follow the contours of the reef and watch for schools of fish.
    </td>
    <td width="50%" valign="top">
      <a href="docs/readme/orbit.jpg"><img src="docs/readme/orbit.jpg" width="100%" alt="Earth from orbit with constellations and flight controls on screen"></a>
      <strong>Fly into orbit</strong><br>
      Look back at Earth against the constellations. Use the flight controls to steer toward your next destination.
    </td>
  </tr>
</table>

## What World captures

Our goal is to represent every species on Earth in its natural habitat and
recreate the places people live, from the shape of a coastline down to the
windows on a neighborhood street. Coverage grows as we add observations
and refine each place.

| Explore | What shapes the scene |
| --- | --- |
| **Cities and terrain** | Building footprints, street imagery and elevation data help recreate the slope of a road, the shape of a roof and the view from a hill. |
| **Plants and wildlife** | Local species records help determine which trees, birds and other animals you encounter in each region. |
| **Ocean depths** | Measured depths trace the contours of the seafloor. Marine observations and depth ranges help place species where they live. |
| **Space** | Follow an orbit, choose a landing site and explore the terrain on foot. |

## How the swarm builds World

[**Aglit AI**](https://aglit.ai/) coordinates swarms of AI agents across
multiple computers. Agents using **Codex, Claude, Grok and Gemini** work in
parallel on different parts of the same world.

For example, one agent can use street photos to reconstruct a building in
Berkeley while another models nearby trees and a third checks whether you
can walk from the sidewalk to the entrance. They share the project through
Aglit AI, so the team can review those changes together in the same scene.

[Explore the Aglit AI repository](https://github.com/Aglit-AI/monorepo)

## First trip

Open the [game](https://world.aglit.ai/), press **M** for the map, and look for
**UC Berkeley**. Head toward Sather Tower. Can you spot the bronze bust of
Abraham Lincoln at the foot of the clock tower?

World opens in public multiplayer. In **Settings**, choose **Play alone** for a
solo trip or start a private party. Anyone with the party code can join.

## Controls

| Move and explore | Keyboard |
| --- | --- |
| Walk | `W` `A` `S` `D` |
| Sprint or dash | `Shift` |
| Jump, then glide | `Space`, then `Space` again in the air |
| Open the map | `M` |

<details>
<summary><strong>Combat, quests and building</strong></summary>

| Action | Input |
| --- | --- |
| Attack or charge | Click or hold the left mouse button |
| Use a skill or ultimate | `E` or `Q` |
| Lock on | `T` |
| Switch heroes | `1` through `4` |
| Character, bag or quests | `C`, `B` or `J` |
| Quest travel or hunt book | `L` or `G` |
| Build walls, floors, ramps or roofs | `U` |

</details>

## Run locally

From the repository root, run either command below. Both start the same Python 3
server. There is no install or build step.

```sh
npm start
```

Or run Python directly if you don’t have npm.

```sh
python3 packages/web/tools/serve.py 8080
```

Open [the local game](http://127.0.0.1:8080/). The browser loads three.js and
three-vrm from `packages/web/assets/vendor/`.

## Explore the code

Start with the [web source map](packages/web/src/README.md) for the game loop,
player controls and world systems. Run `npm run check` from the repository root
to check game data, systems, hunts and modules.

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

World follows the browser’s preferred supported language. See [Localizing World](docs/LOCALIZATION.md) to add messages, translate game content and review coverage.

<details>
<summary><strong>Optional developer chat and local agent controls</strong></summary>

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

</details>

## License

**Any use of Aglit-owned World data requires prior written permission**, including
personal, research and commercial use. Email [support@aglit.ai](mailto:support@aglit.ai)
with the data you need and how you plan to use it. Wait for written approval
before proceeding. Third-party materials retain their own licenses.

[License](LICENSE) · [Game terms](packages/web/src/legal/terms.html) · [Privacy policy](packages/web/src/legal/privacy.html)

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See [model licenses](docs/CHARACTERS.md#asset-provenance) and [credits for animation, scenery and textures](packages/web/assets/anime/CREDITS.txt).

Berkeley map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See the [map data terms](packages/web/src/legal/terms.html#no-scraping) for licensing details.
