// Three Discs, One Lacking. Caitlin Martin's 2010 view for the
// Association for Public Art shows clipped turf against the pale slab.
// Estimated tufts only. The artwork owns the slab and all its contacts.
const id = 'three-discs-parkway-turf';

export function apply(data, frame, key, i, j) {
  if (i !== 4771 || j !== 6205) return;
  const [x, z] = frame.position(39.9557573, -75.1671991);
  const cell = data.cells.get(key(x, z));
  if (!cell || cell.sites.some(site => site.id === id)) return;

  cell.sites.push({ id, type: id, kind: 'monument', x, z,
    draw(site, ground, {tri}) {
      // Match the 2.39 by 2.07 m plinth and bearing in fairmountModels.
      const c = Math.cos(-.77), s = Math.sin(-.77);
      const colors = ['#647839', '#819249', '#536d36', '#95a95a'];
      let seed = 1934;
      const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let side = 0; side < 4; side++) {
        const end = side % 2 === 0;
        const sign = side < 2 ? 1 : -1;
        const half = end ? 1.195 : 1.035;
        const count = end ? 46 : 40;
        for (let k = 0; k < count; k++) {
          const along = half * (2 * (k + random()) / count - 1);
          const out = sign * ((end ? 1.035 : 1.195) + .08 + .74 * random() ** 2);
          const u = end ? along : out, v = end ? out : along;
          const a = x + c*u + s*v, b = z - s*u + c*v;
          const y = ground(a, b) - .005;
          const h = .052 + random() * .064;
          for (let blade = 0; blade < 3; blade++) {
            const angle = blade * 2.094 + random();
            const dx = .021 * Math.cos(angle), dz = .021 * Math.sin(angle);
            const left = [a-dx, y, b-dz], right = [a+dx, y, b+dz];
            const tip = [a-dz*2, y+h*(1-.14*blade), b+dx*2];
            const color = colors[(k + blade + side) % colors.length];
            tri(left, right, tip, color);
            tri(right, left, tip, color);
          }
        }
      }
    }
  });
}
