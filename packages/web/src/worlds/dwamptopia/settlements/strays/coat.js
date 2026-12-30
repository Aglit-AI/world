// strays/coat.js: how Kaya and Toro look, as plain values. Change one, reload, done: nothing else depends on them.
import {dogs} from '../../../../journal/animalScale.js';
export const COATS = [
  { // Kaya · red tricolor Australian Shepherd. Keep the scarf, blaze and eye patch.
    size: dogs.get('stray_0')[1]/63.5, // standing thorax station .51 plus .125 of coat
    coat: '#bb6940', saddle: '#6a382c', pale: '#fff0da', nose: '#3a2733', tongue: '#f08a94', inner: '#c68268',
    saddleFrom: -0.073,
    socks: [0.1, 0.05, 0.05, 0.135],   // pale feet, height in metres: left front, right front, left hind, right hind (0: none)
    blaze: 0.03,                   // half width of the pale stripe between the eyes (0: none)
    patch: 'right',                // a dark patch round one eye: 'left', 'right' or ''
    ears: ['tipped', 'tipped'],        // left and right ear: 'up', 'tipped' or 'hang'
    earSize: .92, tail: { long: 1.04, bushy: 1.1, curl: .54, tip: '#fff0da' },
    eyes: { iris: '#6b3b2a', glow: '#d98a4a' }, scarf: '#3f86a6', scarfEdge: '#ffe2a0',      // scarf '' : none
  },
  { // Toro, a cat
    size: 1.18,              // 1: 0.5 m to the tips of the ears
    coat: '#75656f', saddle: '#40323f', pale: '#f3dfcb', nose: '#c9737a', tongue: '#f08a94', inner: '#d9a09a',
    stripes: 1,                    // 0: plain
    socks: [0.045, 0, 0, 0.03], blaze: 0, patch: '',
    ears: ['up', 'notched'],       // also 'notched': a bite is missing
    earSize: 1, tail: { long: 1, bushy: 1, curl: 1, tip: '#40323f' },
    eyes: { iris: '#c9791f', glow: '#ffd766' }, scarf: '', scarfEdge: '',
  },
  { // Ellie
    size: 1.18, coat: '#211f2b', saddle: '#14131c', pale: '#302e3a', nose: '#554154', tongue: '#f08a94', inner: '#965d78',
    stripes: 0, socks: [0, 0, 0, 0], blaze: 0, patch: '', ears: ['up', 'up'],
    earSize: 1, tail: { long: 1, bushy: 1.15, curl: 1, tip: '#14131c' },
    eyes: { iris: '#69ab54', glow: '#c4ef66' }, scarf: '', scarfEdge: '',
  },
  { // Momo, a peach tabby with cream mittens and a curled tail
    size: 1.18, coat: '#f7ae72', saddle: '#c65a37', pale: '#fff3d5', nose: '#d76769', tongue: '#ff8995', inner: '#ffb6a0',
    stripes: 1, socks: [0.06, 0.06, 0.035, 0.035], blaze: 0.018, patch: '', ears: ['up', 'up'],
    earSize: 1.06, tail: { long: 1.08, bushy: 1.22, curl: 1.24, tip: '#fff3d5' },
    eyes: { iris: '#168f8e', glow: '#8effe2' }, scarf: '#167b80', scarfEdge: '#ffd37b',
  },
];
