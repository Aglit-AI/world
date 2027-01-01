<p align="center">
  <a href="https://world.aglit.ai/"><img src="assets/world-share.png" width="500" alt="A glowing blue Earth surrounded by golden constellations"></a>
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

With Python 3 installed, run this command from the repository root.

```sh
python3 tools/serve.py 8080
```

Open [the local game](http://127.0.0.1:8080/). No build step is required.
The game loads three.js and three-vrm from `assets/vendor/`. The static
server leaves the optional developer chat integration disabled.

## Explore the code

Start with the [world map for developers](src/worlds/README.md). It explains
where to find city streets, wildlife habitats, seafloor contours and orbital flight.

| If you want to… | Start here |
| --- | --- |
| Follow the game loop and understand how modules fit together | [Code guide](WORLD-GUIDE.md) and [module contract](CONTRACT.md) |
| Explore how places are built | [Districts](DISTRICTS.md) |
| Understand avatars, outfits and rigging | [Characters](CHARACTERS.md) |
| Add a language or review translations | [Localization](LOCALIZATION.md) |
| Set up local developer chat or agent controls | [Developer tools](DEVELOPMENT.md) |

## License

**Any use of Aglit-owned World data requires prior written permission**, including
personal, research and commercial use. Email [support@aglit.ai](mailto:support@aglit.ai)
with the data you need and how you plan to use it. Wait for written approval
before proceeding. Third-party materials retain their own licenses.

[License](LICENSE) · [Game terms](src/legal/terms.html) · [Privacy policy](src/legal/privacy.html)

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See [model licenses](CHARACTERS.md#asset-provenance) and [credits for animation, scenery and textures](assets/anime/CREDITS.txt).

Berkeley map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See the [map data terms](src/legal/terms.html#no-scraping) for licensing details.
