// Fit one new JPEG inside the existing 8 KiB chat frame. The original file
// and its name stay on the sender's device. Preview the exact bytes sent.
export async function chatImage(file) {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type) || file.size > 12 * 1024 * 1024)
    throw Error('Choose a PNG, JPEG or WebP under 12 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    for (const edge of [320, 220, 150, 96]) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [.74, .48]) {
        const url = canvas.toDataURL('image/jpeg', quality);
        if (url.startsWith('data:image/jpeg;base64,') && url.length <= 6823) return url.slice(23);
      }
    }
    throw Error('Try cropping your image first.');
  } finally { bitmap.close(); }
}
