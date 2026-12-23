// =============================================================================
// monsters/heights/look.js — the bodies. BODY[kind]() returns { root, mats, flash, shade, air, pose(s) }.
//   air   the group that rises when it hovers         pose(s)  every frame, from
//   s { ph phase, mv move, w windup 0..1, a active 0..1, r recover 0..1, b seconds alive, run 0..1, turn, warn, sleep, dead 0..1,
//       stun, hit 0..1, ouch seconds left, broke, up metres above the ground, look -1..1 where you are, vx vz its speed in its own directions,
//       fall seconds its defeat takes, calm no flicker (reduced flashes) }, and dt
// Every kind has a file of its own, and a face with feelings (face.js).
// =============================================================================
import { skirlsack } from './skirl.js';
import { tottercairn } from './cairn.js';
import { stonelull } from './lull.js';
import { glissel } from './gliss.js';
import { thunderloaf } from './loaf.js';
import { twirlsam } from './twirl.js';
import { hushcap } from './hush.js';
import { floehold } from './floe.js';
import { galleoon } from './galleon.js';

export const BODY = { skirlsack, tottercairn, stonelull, glissel, thunderloaf, twirlsam, hushcap, floehold, galleoon };
