<p align="center">
  <a href="https://world.aglit.ai/"><img src="assets/world-share.png" width="760" alt="A glowing blue Earth surrounded by golden constellations"></a>
</p>

<h1 align="center">Aglit World</h1>

<p align="center">
  Walk through Berkeley, dive with sea turtles, or leave Earth behind.<br>
  Explore a 3D world in your browser, alone or with friends.
</p>

<p align="center">
  <strong><a href="https://world.aglit.ai/">Play Aglit World</a></strong> &nbsp; · &nbsp;
  <a href="#controls">Controls</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="#license">License</a>
</p>

## Where to go first

Try a short walk at UC Berkeley. Press **M** to open the map, find Berkeley,
and head toward **Sather Tower**. Look up at the clock as you approach,
then walk around the tower to find the bronze bust of Abraham Lincoln.

| Destination | Try this |
| --- | --- |
| **Earth** | Follow a city street from a busy intersection to a quiet side road. Look for details in the storefronts and rooftops. |
| **Ocean** | Dive below the surface and look for green sea turtles along the seafloor. |
| **Space** | Fly into orbit, choose a landing site, and explore the terrain on foot. |
| **Dream World** | Sail between the islands of Dwamptopia, meet villagers, and hunt giant beasts. |

**Playing with friends?** World starts in public multiplayer. Open **Settings**
to start a private party or choose **Play alone**. Share your party code only
with the people you want to invite.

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
before proceeding. Third-party materials retain their own licenses. See the [license](LICENSE), [game terms](src/legal/terms.html)
and [privacy policy](src/legal/privacy.html).

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See the [character guide](CHARACTERS.md#asset-provenance) for model licensing and [asset credits](assets/anime/CREDITS.txt) for the CC0 motion clips, older avatars, scenery and textures.

Berkeley map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See the [map data terms](src/legal/terms.html#no-scraping) for licensing details.
