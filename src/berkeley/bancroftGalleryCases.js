// Bancroft Gallery, F2. Koret sill origin, +X north, -Z west, metres.
// Furniture only. Mount once the gallery floor and public route exist.
export function bancroftGalleryCases(parts) {
  function vitrine(name, x, z, length, width, mounts) {
    const id = 'bancroft/gallery/' + name + '/';
    const wood = 0x914e2f, maple = 0xad6840, cloth = 0xe5d6b9;
    const add = (key, dx, y, dz, w, h, d, color, kind = 'trim', glass = false, tilt = 0) =>
      parts.push([id + key, x + dx, y, z + dz, w, h, d, color, kind, glass, 0, tilt]);

    // The host textures opaque runs longer than two metres. Recess the
    // toe and plant real rails on the carcass instead of painting shadows.
    add('foot', 0, .045, 0, width - .14, .09, length - .16, wood);
    add('cabinet', 0, .45, 0, width - .064, .72, length - .064, wood);
    add('rim', 0, .839, 0, width, .058, length, maple);
    add('felt', 0, .874, 0, width - .068, .012, length - .068, cloth);
    for (const side of [-1, 1]) {
      const edge = side * (width / 2 - .025);
      for (const end of [-1, 1])
        add('stile/' + side + '/' + end, edge, .45, end * (length / 2 - .076),
          .014, .72, .088, maple);
      add('apron/' + side, edge, .766, 0, .014, .088, length - .24, maple);
      add('side/' + side, edge, 1.083, 0, .01, .43, length - .04, 0xf4fcfa, 'trim', true);
      add('end/' + side, 0, 1.083, side * (length / 2 - .025),
        width - .06, .43, .01, 0xf4fcfa, 'trim', true);
    }
    add('lid', 0, 1.304, 0, width - .04, .012, length - .04, 0xf4fcfa, 'trim', true);
    // One closed envelope includes the glass. No second set of pane obstacles.
    add('envelope', 0, .655, 0, width, 1.31, length, 0, 'limit');

    for (const [key, dz, span, depth] of mounts) {
      const angle = .46, lift = span * Math.sin(angle) / 2;
      // V cradles. Each leaf meets the central spine at its lower edge.
      add(key + '/spine', 0, .9, dz, .034, .04, depth, 0x594439);
      for (const side of [-1, 1]) {
        const dx = side * (span * Math.cos(angle) / 2 + .004);
        add(key + '/leaf/' + side, dx, .925 + lift, dz,
          span, .012, depth, 0x76553c, 'trim', false, side * angle);

        // Berkeley gallery photo 5448: open bindings on sloped supports.
        // Offset each layer along the leaf normal so the fore edges stay parallel.
        const book = (part, rise, w, h, d, color, offset = 0) =>
          add(key + '/' + part + '/' + side,
            dx + side * (offset * Math.cos(angle) - rise * Math.sin(angle)),
            .925 + lift + rise * Math.cos(angle) + offset * Math.sin(angle),
            dz, w, h, d, color, 'trim', false, side * angle);
        const thick = .012 + (key.charCodeAt(0) % 4) * .004;
        const gutter = thick * .55;
        book('board', .009, span - .004, .006, depth - .008,
          key === 'c' || key === 'd' ? 0x483529 : 0x693625);
        book('pages', .012 + thick / 2, span - .014 - gutter, thick,
          depth - .022, 0xc7a472, gutter / 2);
        book('sheet', .013 + thick, span - .014 - gutter, .002,
          depth - .023, side < 0 ? 0xf2dfb9 : 0xf8ebca, gutter / 2);
        book('rule', .0146 + thick, .002, .0012, depth * .72,
          0x90623e, span * .32);
      }
    }
  }

  vitrine('folio', 6.65, -12.1, 2.38, 1.04,
    [['a', -.69, .248, .36], ['b', -.06, .193, .29], ['c', .61, .22, .32]]);
  vitrine('quarto', 9.9, -11.6, 2.12, .92,
    [['d', -.48, .205, .31], ['e', .35, .26, .39]]);
}
