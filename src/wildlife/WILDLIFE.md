# Wild animals

Peaceful hybrids of our own design, one or more herds per kind in its home region. `kinds.js` holds every kind: shape, colours,
habits, voice, food, what it sheds and how it flees. `U`, then "Visit wild animals", goes from kind to kind.

- **Shared world:** where a herd is comes from a fixed seed and the clock, so every player sees the same herd in the same place
  without any messages. Scares answer to every player near. A friend's petting, feeding and what an animal sheds stay on
  their own screen.
- **Fleeing:** `flee.at` is how close somebody may walk, `flee.loud` how close somebody may run, ride or fight. `style` picks the
  way out in `escape()` in `index.js`.
- **A new kind:** add an entry to `KINDS`. Feet at y 0, facing +Z. Look at it in the game from the front, the side and moving.
