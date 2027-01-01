// Paseo de las Esculturas, Boedo. OSM node 4429989003, OpenFreeMap
// 20261227 z14/5533/9873. Avenida Boedo runs (1631,1324) to (1691,2011).
// https://weboeba.com/boedo/oe/2955labestia.html photos 1–2 show grey
// scored flags and a rose inner walk. T3 inferred dimensions and joints.
const id = "boedo-la-bestia-vereda";
const length = Math.hypot(60, 687);
const east = 60 / length, south = 687 / length;

export function apply(data, frame, key, i, j) {
  if (i !== 5533 || j !== 9873) return;
  const [x, z] = frame.position(-34.6235017, -58.4161628);
  const cell = data.cells.get(key(x, z));
  if (!cell || cell.sites.some(site => site.id === id)) return;
  cell.sites.push({id, type: id, kind: "monument", x, z, draw});
}

function draw({x, z}, ground, {quad}) {
  // Across points inland, along points towards the southern approach.
  function point(across, along, lift) {
    const u = x + south * across + east * along;
    const v = z - east * across + south * along;
    return [u, ground(u, v) + lift, v];
  }
  function face(a, b, w, d, lift, color) {
    quad(point(a, b+d, lift), point(a+w, b+d, lift),
         point(a+w, b, lift), point(a, b, lift), color);
  }

  const grey = ["#969993", "#a6a8a1", "#a1a39f", "#969a99"];
  const rose = ["#ae8073", "#bb9082", "#b78a7a", "#ba8979"];
  for (let row = -12; row < 12; row++) {
    for (let col = -2; col < 7; col++) {
      // Leave the entire authored rail envelope and plinth clear.
      if (col < 2 && row >= -3 && row < 3) continue;
      const a = col * .4, b = row * .4;
      const tones = col < 3 ? grey : rose;
      face(a, b, .4, .4, .043, "#696760");
      face(a+.007, b+.007, .386, .386, .047, tones[(row*7 + col*3) & 3]);
      // Recessed-looking cross scores within each larger bedded flag.
      for (const offset of [.1, .2, .3]) {
        face(a+offset-.004, b+.007, .008, .386, .049, "#77756e");
        face(a+.007, b+offset-.004, .386, .008, .050, "#77756e");
      }
    }
  }
}
