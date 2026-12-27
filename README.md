# World

**World: Brain rot, slop, anime, memes** is an original open-world action RPG that runs in the browser. You explore a
hand-built island as a party of four heroes, combine six elements, fight camps and giant beasts, and relight the dwamps
that hold up a broken sky.

Everything is plain JavaScript modules and three.js. There is no build step.

## Run it

```bash
python3 tools/serve.py 8080
```

Then open http://127.0.0.1:8080/ in a browser. The page loads three.js and three-vrm from a CDN, so it needs an internet connection.

World follows the browser’s preferred supported language. See [Localizing World](LOCALIZATION.md) to add messages, translate game content and review coverage.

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

## Where things are

[District tasks and the place design workflow](DISTRICTS.md)

| Path | What |
| --- | --- |
| `src/` | The game. `main.js` starts it; `data.js` holds all content |
| `src/anime/` | Hero models, costumes, world art and Veyrhowl, the dawn wolf |
| [Character guide](CHARACTERS.md) | Clothing, body controls, saved looks, campus outfits, rigging and manual checks |
| `assets/anime/` | Models, movement clips and textures, with their credits |
| `CONTRACT.md` | How the modules fit together. Read it before changing code |
| `HUNT.md`, `SYSTEMS.md` | Designs for beast hunts, building, parrying and music (in progress) |
| `tools/` | Local server and data checks (`node tools/validate.mjs`) |

## Credits

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat). See the [character guide](CHARACTERS.md#asset-provenance) for model licensing and `assets/anime/CREDITS.txt` for the CC0 motion clips, older avatars, scenery and textures.
