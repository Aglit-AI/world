// Private to this browser. Keep the validated file and link out of game
// saves, multiplayer state and analytics. The renderer owns all model I/O.
let binding, pending, saved = Promise.resolve();
export const localAvatar = Object.assign(new EventTarget(), {
  ready: false, busy: false, name: '', canReset: false, message: '', error: false,
});

function notify(message = '', error = false) {
  Object.assign(localAvatar, { ready: !!binding, busy: !!pending, message, error });
  localAvatar.dispatchEvent(new Event('change'));
}

// undefined reads the one selection, null deletes it. Close on every path
// so a tab left on the title screen never blocks a future database upgrade.
async function stored(source) {
  const db = await new Promise((resolve, reject) => {
    const open = indexedDB.open('world.local-avatar', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('avatars');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
    open.onblocked = () => {
      open.onsuccess = () => open.result.close();
      reject(new Error('Close other game tabs and try again.'));
    };
  });
  try {
    return await new Promise((resolve, reject) => {
      const read = source === undefined;
      const tx = db.transaction('avatars', read ? 'readonly' : 'readwrite');
      const store = tx.objectStore('avatars');
      const request = read ? store.get('current') : source === null ? store.delete('current') : store.put(source, 'current');
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

function avatarLink(input) {
  const text = input.trim();
  let link;
  try { link = new URL(text); } catch { throw new Error('Paste a complete HTTPS link to a VRM file.'); }
  const local = link.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(link.hostname);
  if ((!local && link.protocol !== 'https:') || !/^https?:\/\/[^/]/i.test(text) || /[\\\r\n\t]/.test(text)) {
    throw new Error('Use an HTTPS link. HTTP is allowed only on localhost.');
  }
  if (link.username || link.password || /^https?:\/\/[^/?#]*@/i.test(text) || text.includes('#')) {
    throw new Error('Remove credentials and the # fragment from the link.');
  }
  return link;
}

// A new hero retires the previous callback and any unfinished restore.
// apply(File | string | null, AbortSignal) resolves after the switch succeeds.
export function bindLocalAvatar(apply) {
  pending?.abort();
  pending = null;
  const owner = binding = { apply };
  localAvatar.name = '';
  localAvatar.canReset = false;
  chooseLocalAvatar();
  return () => {
    if (owner !== binding) return;
    binding = null;
    pending?.abort();
    pending = null;
    notify();
  };
}

export async function chooseLocalAvatar(source) {
  if (!binding || pending) return false;
  const restore = source === undefined;
  const job = pending = new AbortController();
  const { signal } = job;
  let message = '', error = false;
  notify(restore ? 'Checking for a saved avatar…' : source === null ? 'Restoring original character…' : 'Loading avatar…');
  try {
    if (restore) {
      // A previous hero may have finished applying just before a swap.
      await saved;
      if (signal.aborted) return false;
      try { source = await stored(); } catch {
        message = 'Browser storage unavailable. You can still use an avatar this session.';
        error = true;
        return false;
      }
      if (signal.aborted || source == null) return false;
      localAvatar.canReset = true;
      notify('Restoring saved avatar…');
    }
    let name = '';
    if (typeof source === 'string') {
      const link = avatarLink(source);
      source = link.href;
      name = link.host;
    } else if (source !== null) {
      if (!(source instanceof File) || !/\.vrm$/i.test(source.name)) throw new Error('Choose a .vrm file.');
      if (!source.size || source.size > 24 * 1024 * 1024) throw new Error('Choose a nonempty VRM file up to 24 MB.');
      name = source.name;
    }
    const result = await binding.apply(source, signal);
    if (signal.aborted) return false;
    if (result === false || result?.ok === false) throw new Error('Could not load this avatar.');
    localAvatar.name = name;
    localAvatar.canReset = source !== null;
    if (!restore) {
      const commit = stored(result?.file || source);
      saved = commit.catch(() => {});
      try { await commit; } catch {
        if (signal.aborted) return false;
        localAvatar.canReset = true;
        message = source === null ? 'Original restored. The saved avatar could not be removed. Try Reset again.' :
          'Avatar active for this session. The browser could not save the change.';
        error = true;
      }
    }
    return !signal.aborted;
  } catch (err) {
    // Never display a signed link or a redirect URL from a network error.
    const text = String(err?.message || '');
    message = text && !/https?:|blob:|data:/i.test(text) ? text.slice(0, 180) :
      'Could not load this avatar. Check the file or link and try again.';
    error = true;
    return false;
  } finally {
    if (job === pending) {
      pending = null;
      notify(message, error);
    }
  }
}
