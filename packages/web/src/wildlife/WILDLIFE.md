# Wild animals

Peaceful hybrids of our own design, one or more herds per kind in its home region. `kinds.js` holds every kind: shape, colours,
habits, voice, food, what it sheds and how it flees. `U`, then "Visit wild animals", goes from kind to kind.

- **Shared world:** where a herd is comes from a fixed seed and the clock, so every player sees the same herd in the same place
  without any messages (`herds.js`). Scares answer to every player near. Petting and what an animal sheds stay on one's own screen.
- **Fighting and feeding:** `rules.js` decides both, on the server for a shared world (`server/wilds.mjs`) and in the window when alone;
  `bond.js` shows the answers. A beaten animal vanishes in a puff, leaves materials and is back after 5 minutes. Fed one to three
  times with something it likes, it becomes that player's pet, and its place in the herd is filled after 15 minutes. Most damage wins
  the materials; the first to finish feeding gets the pet. Babies cannot be hurt.
- **Pets:** `pets.js`, saved with the journey. `0` (or the paw on a phone) opens the page to name, call, send home or free them. One
  walks along at a time, friends see it, and nothing can hurt it.
- **Shapes:** `forms.js` holds the building pieces, `folk.js` and `flock.js` the figures, near and far.
- **Fleeing:** `flee.at` is how close somebody may walk, `flee.loud` how close somebody may run, ride or fight. `style` picks the
  way out in `escape()` in `index.js`.
- **A new kind:** add an entry to `KINDS`. Feet at y 0, facing +Z. Look at it in the game from the front, the side and moving.
- **Shore, rivers and sea:** `sea/`, one file per batch of four, its own fields explained in `sea/index.js`. `sea/places.js` reads beaches, lakes,
  bays and open water from the land itself, so new coasts fill by themselves. `sea/ways.js` moves the animals, `sea/leaves.js` holds what they leave.

For new models and repairs, follow [World animal development](../../skills/world-animals/SKILL.md). Check anatomy, motion and detail transitions in the active renderer.
