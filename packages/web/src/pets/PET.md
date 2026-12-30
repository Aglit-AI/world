# The pet slime

Every player has their own slime from the first minute. New slimes start with a random name. The die beside the name picks another, and changing clothes preserves the saved name.
It is never a target, blocks nobody and does no damage.

## Where things live

| File | What it holds |
| --- | --- |
| `look.js` | The look as plain data, the choices and `cleanLook`, the pure checking function. No three.js, no DOM. The server may import it. |
| `model.js` | `buildSlime(look)`: the three.js figure. |
| `wear.js` | Hats and neck items. |
| `follow.js` | `makeCompanion(look, host, { scene, mine })`: a slime that keeps somebody company. |
| `styler.js` | The styler: live preview, Surprise me, Undo, Done, Leave at home. |
| `index.js` | The player's own slime: save, prompt, stroking, opening the styler. |

## For the opening team

These come from `src/pets/index.js`, or use `G.sys.pet` once the game has started.

- `getLook()` returns the current look, already checked.
- `setLook(look, { save = true })` checks and applies the look. When it changes, it stores the look in `G.world.pet`, emits `pet:changed { look }` and asks for a save.
- `openStyler({ page = 'body' | 'face' | 'wear', onDone(look) })` opens the styler. It returns false outside play or dialogue, so open it after the hero is in the world.
- `buildSlime(look)` returns a bare figure for a title or opening scene. Call `dispose()` on it when done.
- `call()` brings the slime to the hero at once with a small pop.

The styler is already reachable from the pause menu ("Your slime"), from the Heroes screen and by touching the slime twice.

## For the co-op team

You do not need to change anything in `src/pet`. Nothing in `src/net` or `server` was edited for the slime.

1. Send the look as data only: `cleanLook(look)` from `look.js`. It is under 300 bytes of JSON. Send it when a friend joins and on each `pet:changed`.
2. On the receiving side, always pass what arrives through `cleanLook` before using it. The name is plain text: show it with `textContent`, or escape it, never as HTML. `cleanLook` removes markup and limits the name to 16 characters.
3. To show a friend's slime, call `makeCompanion(look, host, { scene })` with `mine` left false. `host()` must return the friend's figure as `{ x, y, z, yaw, vx, vz, air, still, fight }`:
   - `air`: in the air (gliding, flying or jumping);
   - `still`: seconds without moving;
   - `fight`: true while fighting.

   Call `update(dt)` every frame, `setLook(look)` when their look changes, and `dispose()` when they leave.
4. A look with `stay: true` means that player left the slime at home: do not show it.
5. Other people's slimes never take prompts and never move out of the way of the camera; only the player's own slime does that.

## Save

The look is kept with the journey in `G.world.pet`, inside the existing `lumenreach` save. No new save key is used. A missing or broken look becomes the default through `cleanLook`.

## Premium pets

The signed-in account owns purchases in the existing SQLite store. Journey data holds appearance only. Test and live purchases are separate. No KV namespace is needed.

1. On the operator machine, supply STRIPE_ACCOUNT_ID and STRIPE_SECRET_KEY from the merchant secret store. Run `node tools/pet-listings.mjs` to provision test mode. With `--live` the tool only verifies existing products and payment links. Supply WORLD_PET_PRODUCTS as a JSON object mapping each pet identifier to its Stripe product ID. Each link needs world_pet metadata matching the product. Keep the API key off the game host.
2. Configure the Stripe endpoint at the game's public `/pet-shop/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded`. The address worker must forward Stripe-Signature on this route.
3. Supply the printed WORLD_PET_LINKS JSON and the endpoint's WORLD_PET_WEBHOOK_SECRET through the protected server environment. Keep the signing secret out of source, public settings and client builds.
4. In test mode, start in the signed-in Pets menu so checkout receives the account reference. Confirm a paid pet survives a new session and a full refund removes access. Avoid distributing bare payment links, which omit that reference.
