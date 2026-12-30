# Jichen, the healer

Jichen sits on the grass just outside the west gate of Dwampville, with a bench, a kettle and drying herbs. In their forties, calm hands, dry humour. They
take the pulse of everything, benches included. In every line it is "they".

- **Outline:** a big round drying tray on the back, bundles of herbs hanging from its rim. Ink green, turmeric, a little coral; one white lock.
- **Heal us** (talk with F, then 1): every hero of the party is full, back on their feet and free of harmful effects. It costs nothing.
- Then a minute's wait. Not in a fight, nor within five seconds of one's own last blow.
- Other players within six metres who are not fighting are healed along. Their own wait does not begin.
- "Say something" is talk only. Nothing typed there can heal.

## Who decides

Alone, `src/worlds/dwamptopia/settlements/healer/index.js` keeps the rules. In a shared world `server/healer.mjs` does: the message `jichen` carries nothing, and the server goes by
where it saw the player, when they last asked and last struck, and whether they stand. What it gave goes into the same count as potions
(`server/heals.mjs`). Leaving the world and joining again forgets the wait, as with potions. Whether a fallen hero of the party is really down is known to that
player's own game only, as everywhere (see the limit in `POTIONS.md`).

| What | Where |
| --- | --- |
| Name, place, lines, the numbers | `src/worlds/dwamptopia/settlements/healer/who.js` |
| Body and clothes | `src/worlds/dwamptopia/settlements/healer/look.js` |
| Bench, kettle, rack | `src/worlds/dwamptopia/settlements/healer/place.js` |
| Voice, things to ask, persona | `src/audio/barks.js`, `src/talk/lines.js`, `server/voice/personas.mjs` |
| Checks | `server/healerchecks.mjs`, run by `node server/check.mjs PORT` |
