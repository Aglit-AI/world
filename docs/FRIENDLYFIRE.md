# Friendly fire

Friendly fire starts on. Players can turn it off in Settings. In a shared world two players can hurt each other only when **both** have it on. Alone it does nothing.

- It counts five seconds after it is switched on. For eight seconds after a blow, given or taken, it cannot be switched off.
- A small orange petal stands before the name of everybody who has it on.
- Nobody can be hurt, or hurt anybody, in Dwampville, in their own house, with a menu or a conversation open, while away or on the ground, and for five
  seconds after joining, travelling or getting up.
- Every move takes its own share of full health, whatever the levels and gear: about 3% for a light swing, never more than 25% at once, and one player can
  take at most 45% from another at one go and 20% a second after that. Potions that raise attack or defence do not count here, nor does a ward.
- Dodges and parries work as against monsters. The other player reads "Dodged" or "Parried".
- Falling to a player costs nothing: no items, no wear on gear. You get up as always, at the last Waylamp or by a friend's hand.

## Who decides

`server/duel.mjs`: who has it on, where and when it counts, whether the move was really made, reaches that far and has a blow left, how much it takes and
how far it pushes. A client only names the move and the player it met; there is no field for an amount. The numbers are in `src/worlds/dwamptopia/battles/duel/rules.js`.

From the first blow the server keeps its own count of each hero's health: down by the blows it let through, up by the heals it gave. That count decides who
falls. What a player reports about their own health only matters for where the count begins, so a changed game that ignores its damage still loses. Food,
wards and other help from outside `server/heals.mjs` do not raise the count, and the health bar follows it down.
A dodge or a parry counts only if the press itself reached the server in time (`guard`), with a quarter of a second allowed for the line. Without it, or
without an answer, the blow stands. A bout ends when nobody has struck for eight seconds, when all heroes of one player are down, or when a player leaves or loses the
connection. Nobody wins anything.

`src/worlds/dwamptopia/battles/duel/index.js` reports the moves that met somebody, tells every press, and shows how it ended.

Checks: `server/duelchecks.mjs`, run by `node server/check.mjs PORT`.
