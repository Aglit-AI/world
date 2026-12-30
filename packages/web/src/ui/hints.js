// hints.js: one rule for every hint. While a window is open (hunt result, inventory, map, a talk, a panel that needs the mouse)
// hints wait: they are out of sight and their time stands still, and they come back when the window is closed.
// A new hint asks hintsWait() before it counts its time, and adds its element to the list below.
import { G, on } from '../core.js';

const HINTS = ['#once-hint', '.op.inplay .op-cap'];            // build/ui.js, anime/opening.js. tutorial/ takes its own card away
export const hintsWait = () => G.mode !== 'play' || !!G.uiHold;

const style = document.createElement('style');
style.textContent = HINTS.map((q) => 'body.hints-wait ' + q).join(',') + '{visibility:hidden!important}';
document.head.append(style);
const look = () => document.body.classList.toggle('hints-wait', hintsWait());
on('mode:changed', look);
setInterval(look, 120);                                        // uiHold has no event
