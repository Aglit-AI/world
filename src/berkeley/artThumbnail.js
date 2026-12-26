// Read the already rendered inspection view exactly once. The dialogue and
// HUD live in the DOM, so the thumbnail contains only the work and its site.
export function photographArt(real, view, camera, ready) {
  if (!real || !camera) return ready('');
  const prior = real.capturePreview;
  let settled = false;
  const timer = setTimeout(() => finish(''), 2200);
  function finish(image) {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    if (real.capturePreview === capture) real.capturePreview = prior;
    ready(image);
  }
  function capture(canvas) {
    const pose = view(camera.aspect);
    if (!pose || !canvas.width || !canvas.height) return finish('');
    const [fov,x,y,z] = pose;
    // The normal camera eases in. Reduced motion jumps directly to this pose.
    const p = camera.position;
    if (Math.hypot(p.x-x,p.y-y,p.z-z) > .18 || Math.abs(camera.fov-fov) > .2) return;
    let image = '';
    try {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 96;
      const w = canvas.width, h = canvas.height;
      // The inspection lens reserves the bottom quarter for the wall label.
      const side = Math.floor(Math.min(w, h * .8));
      const ctx = tile.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, (w-side)/2, Math.max(0, .38*h-side/2), side, side, 0, 0, 96, 96);
      image = tile.toDataURL('image/jpeg', .78);
    } catch { /* A restricted drawing buffer still allows a journal record. */ }
    finish(image);
  }
  real.capturePreview = capture;
}

// Previous discoveries had only an id. Keep these legible while offline or
// if the player dismissed the camera move before the inspection frame.
export function artSketch(id, type) {
  let drawing;
  if (id === 'paris-eiffel' || id === 'tokyo-tower') {
    drawing = '<path d="M30 4h4l1 19 4 14 15 22H42a10 10 0 0 0-20 0H10l15-22 4-14z"/><path d="M25 22h14v4H25zM20 35h24v4H20z" fill="#e2ae5f"/>';
  } else if (id.startsWith('giza-') || type === 'pyramid') {
    drawing = '<path d="M4 51 35 12l25 39Z"/><path fill="#e2ae5f" d="M4 51 35 12l5 39Z"/>';
  } else if (id === 'chicago-cloud-gate') {
    drawing = '<path d="M6 36C3 18 23 12 40 15c18 3 25 22 13 31-11 9-13-7-22-7S7 58 6 36"/><path d="M12 30Q28 11 49 25Q30 20 12 30" fill="#fff2ce"/>';
  } else if (type === 'tower' || type === 'bell tower' || type === 'obelisk' || id === 'berkeley-campanile') {
    drawing = '<path d="M22 56h20v3H22zM26 54l1-38 5-12 5 12 1 38Z"/><path d="M32 4v50h6l-1-38Z" fill="#e2ae5f"/>';
  } else if (type === 'arch' || id === 'paris-triomphe') {
    drawing = '<path d="M9 54V15h46v39H43V35a11 11 0 0 0-22 0v19Z"/><path d="M7 10h50v7H7z" fill="#e2ae5f"/>';
  } else if (type === 'fountain' || id === 'berkeley-ludwig') {
    drawing = '<path d="M6 41h52q-6 13-26 13T6 41M19 24h26q-5 8-11 8v8h-4v-8q-6 0-11-8"/><path d="M32 22Q23 0 13 24M32 22Q41 0 51 24M32 22V6" fill="none" stroke="#559ba4" stroke-width="3"/>';
  } else if (/mosaic|relief|mural|painting/i.test(type)) {
    drawing = '<path d="M5 11h54v42H5z"/><path fill="#fff2ce" d="M10 16h44v32H10z"/><circle cx="42" cy="25" r="6" fill="#e2ae5f"/><path d="M10 46 25 25l10 14 7-6 12 13Z"/>';
  } else {
    drawing = '<path d="M15 54h34v5H15zM19 52C-6 17 55-16 53 25 52 40 30 45 30 52Zm6-8c15-11 27-23 15-29-13-6-25 21-15 29" fill-rule="evenodd"/><circle cx="31" cy="28" r="6" fill="#e2ae5f"/>';
  }
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#315575">'+drawing+'</g></svg>');
}
