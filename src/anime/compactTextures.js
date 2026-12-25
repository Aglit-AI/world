// Resize only immutable, bundled colour maps before the first GPU upload.
// Both loaders use flipY=false. Keep the original orientation and straight
// alpha, and never close a source that another GLTF sampler can still use.
const pending = new WeakMap();
export function compactImage(image) {
  if (!image || image.width < 1024 || image.height < 1024) return image;
  if (!pending.has(image)) pending.set(image, resize(image));
  return pending.get(image);
}

async function resize(image) {
  const width = image.width >> 1, height = image.height >> 1;
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(image, {
        resizeWidth: width, resizeHeight: height, resizeQuality: 'high',
        premultiplyAlpha: 'none', colorSpaceConversion: 'none'
      });
      if (bitmap.width === width && bitmap.height === height) return bitmap;
      // Some WebViews accept the options but return a full-size bitmap.
      if (bitmap !== image) bitmap.close();
    } catch { /* Fall through to the same sRGB canvas used by costumes. */ }
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (ctx && !ctx.isContextLost?.()) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, width, height);
      if (!ctx.isContextLost?.()) return canvas;
    }
    canvas.width = canvas.height = 0;
  } catch { /* Memory pressure must not prevent a valid image from loading. */ }
  return image;
}
