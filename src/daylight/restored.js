// =============================================================================
// Aglitica: daylight/restored.js
// The browser may take the graphics memory away (phones, computers short of memory) and give an empty one back. three.js uploads every picture
// and shape again by itself, but not what the graphics card painted for us: the ground, the clouds, dyed clothes. Whoever paints such a picture
// once says here how to paint it again. three.js has already set itself up anew when these run, in the order they were given.
//   onRestored(renderer, () => paintAgain())
// Try it: G.three.renderer.forceContextLoss(), and forceContextRestore() a second later.
// =============================================================================
export function onRestored(renderer, fn) {
  renderer.domElement.addEventListener('webglcontextrestored', () => { try { fn(); } catch (err) { console.error('[restored]', err); } });
}
