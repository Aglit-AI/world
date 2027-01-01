# Aglit World

[**Play in your browser**](https://world.aglit.ai/) · [Controls](#controls) · [Run locally](#run-locally) · [License](#license)

Walk through real cities, dive below the ocean surface, or fly into space.
Aglit World is a 3D exploration game that runs in your browser.

## Your first trip

Open the map with **M** and pick a place to explore. Walk the streets with
**W A S D**, then press **Space** to jump and tap it again to glide.

World starts in public multiplayer. To explore on your own, open **Settings**
and choose **Play alone**. You can also start a private party with friends.
Only share the channel code with people you want to join.

## License

**Any use of Aglit-owned World data requires prior written permission**, including
personal, research and commercial use. Email [support@aglit.ai](mailto:support@aglit.ai)
with the data you need and how you plan to use it. Wait for written approval
before proceeding. Third-party materials retain their own licenses. See the [license](LICENSE), [game terms](src/legal/terms.html)
and [privacy policy](src/legal/privacy.html).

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

## Run locally

From the repository root, start the local server with Python 3.

```sh
python3 tools/serve.py 8080
```

Open [localhost on port 8080](http://127.0.0.1:8080/). No build step is
required. Keep an internet connection available for three.js and three-vrm.
The static server does not run the optional developer chat integration.

## Explore the code

| If you want to… | Start here |
| --- | --- |
| Follow the game loop and understand how modules fit together | [Code guide](WORLD-GUIDE.md) and [module contract](CONTRACT.md) |
| Explore how places are built | [Districts](DISTRICTS.md) |
| Understand avatars, outfits and rigging | [Characters](CHARACTERS.md) |
| Add a language or review translations | [Localization](LOCALIZATION.md) |
| Set up local developer chat or agent controls | [Developer tools](DEVELOPMENT.md) |

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See the [character guide](CHARACTERS.md#asset-provenance) for model licensing and [asset credits](assets/anime/CREDITS.txt) for the CC0 motion clips, older avatars, scenery and textures.

Berkeley map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See the [map data terms](src/legal/terms.html#no-scraping) for licensing details.
