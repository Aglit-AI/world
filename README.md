<p align="center">
  <a href="https://world.aglit.ai/"><img src="assets/world-share.png" width="760" alt="A glowing blue Earth surrounded by golden constellations"></a>
</p>

<h1 align="center">Aglit World</h1>

<p align="center">
  Explore Earth, the ocean, space and the islands of Dwamptopia.<br>
  Play solo or with friends in your browser.
</p>

<p align="center">
  <strong><a href="https://world.aglit.ai/">Play now</a></strong> &nbsp; · &nbsp;
  <a href="#first-trip">First trip</a> &nbsp; · &nbsp;
  <a href="#controls">Controls</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#license">License</a>
</p>


## First trip

Open the [game](https://world.aglit.ai/), press **M** for the map, and look for
**UC Berkeley**. Head toward Sather Tower. Can you spot the bronze bust of
Abraham Lincoln at the foot of the clock tower?

World opens in public multiplayer. In **Settings**, choose **Play alone** for a
solo trip or start a private party. Anyone with the party code can join.

## Pick a destination

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Earth</h3>
      <p>Follow a street through a real city. Look up at the rooflines, then turn down a side street to see how the neighborhood changes.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Ocean</h3>
      <p>Leave the coast and dive. Watch the light change as you descend and look for green sea turtles over the seafloor.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Space</h3>
      <p>Fly into orbit, pick a landing site, and step out to explore the terrain you saw from above.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Dream World</h3>
      <p>Sail between the islands of Dwamptopia. Meet villagers, follow their quests, and hunt giant beasts with your party of heroes.</p>
    </td>
  </tr>
</table>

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
where to find city streets, marine life, orbital flight and the Dream World
quest system.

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
