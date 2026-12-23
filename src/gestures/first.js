// gestures/first.js - main.js loads this before everything that listens to keys. While the row of faces or the wheel is open the number keys
// belong to it, so they must reach it before the wardrobe (7), the inventions (8), the boat (9) and the belt (5).
export const first = { row: null, wheel: null };
if (typeof window !== 'undefined') window.addEventListener('keydown', (e) => { for (const f of [first.wheel, first.row]) if (f && !e.defaultPrevented) f(e); }, true);
