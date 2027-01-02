# Hollow shells and transparent glass

Build a hollow envelope from the first save. Leave usable empty space for Tier 0. Keep floors, ceiling undersides, inner wall faces and real depth behind windows. Preserve authored rooms, shops, stairs and entrances. No solid building-sized box, stock core, fake room image, emissive rectangle or dark backing just behind a pane.

In a replaceDefault draw callback, destructure glassSheet from the kit. World batches clear panes in src/worlds/earth/districts/district.js. Use the same measured openings for wall cuts, frames, panes and later interior alignment.

For example, this vertical pane spans two sill corners on a wall parallel to X. Adapt the coordinates to the actual facade. The corners are [x,y,z] in the same frame as the wall. The last argument is height, not top elevation.

```js
function windowPane({glassSheet}, x0, x1, z, sill, head) {
  glassSheet([x0, sill, z], [x1, sill, z], head - sill)
}
```

Build wall strips below, above and between openings. Stop the wall at the jambs, including its inside face. Recess the pane within the reveal. Keep mullions narrow. Use one sheet per opening. Rotated walls use the two actual endpoints. For a moving glazed door, attach the transparent pane to the moving leaf. Keep glass collision and accessible doorway gaps consistent with its state.

Match tint, frosting, shades and opaque panels to photo evidence. Keep clear glass transparent. Do not fake darkness by painting over openings. Preserve privacy and closures. Hollow does not imply public access.

For each building on hosted Dev, move sideways past a window at eye height. Confirm parallax against the floor or far wall, without seeing through an unintended hole in the rear facade. Check from inside where accessible, near and far, day and night. Attach paired oblique views and a wide group comparison to visual todos. Report unverified glazing as partial. No repeated retries.
