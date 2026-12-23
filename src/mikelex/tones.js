// mikelex/tones.js: the voice of Mikelex. barks.js turns words into syllables for everybody; here each syllable is a soft round tone, like a
// fingertip on a glass, with a small wooden tap in front. Made in code, no recordings. Returns what barks.js expects from render().
export function tones(ac, out, v, list, t0, level) {
  const tail = list[list.length - 1], until = t0 + tail.t + tail.d, end = until + 0.5, g = ac.createGain(), soft = ac.createBiquadFilter(), src = [];
  soft.type = 'lowpass'; soft.frequency.value = 2600; soft.Q.value = 0.3; soft.connect(g); g.connect(out); g.gain.value = 1;
  for (const s of list) {
    const t = t0 + s.t, d = Math.max(0.05, s.d), loud = level * s.loud * (1 - s.br * 0.55);
    for (const [x, part, fall] of [[1, 1.25, 1], [2.01, 0.3, 0.6], [3.98, 0.1, 0.25]]) {
      const o = ac.createOscillator(), a = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(s.p0 * x, t); o.frequency.linearRampToValueAtTime(s.p1 * x, t + d);
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(loud * part, t + 0.014); a.gain.setTargetAtTime(0, t + d * 0.35, (d * 0.5 + 0.05) * fall);
      o.connect(a); a.connect(soft); o.start(t); o.stop(Math.min(end, t + d + 0.45)); src.push([o, Math.min(end, t + d + 0.45)]);
    }
    if (s.from) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.03); a.gain.setValueAtTime(loud * 0.35, t); a.gain.exponentialRampToValueAtTime(loud * 0.002 + 1e-6, t + 0.045); o.connect(a); a.connect(soft); o.start(t); o.stop(t + 0.05); src.push([o, t + 0.05]); }
  }
  src[src.length - 1][0].onended = () => setTimeout(() => { try { g.disconnect(); } catch (e) { /* done */ } }, 600);
  return { g, until, stop: (t) => { for (const [o, at] of src) try { o.stop(Math.min(at, t)); } catch (e) { /* over */ } } };
}
