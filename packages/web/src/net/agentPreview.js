import { t } from '../i18n.js';
import { worldClose } from '../ui/worldMenu.js';

// Only a final reply matching this request and an applied scenery update can
// trigger capture. Never accept URLs, image bytes or markup from chat.
export function previewRequest(message, state) {
  const key = crypto.randomUUID();
  const suffix = '\n\nOnly for verified visible scenery edits here, end on its own line: [view:' + key + ':REVISION] using the served 10-digit lowercase hex revision.';
  const start = state?.sceneUpdate;
  return {
    message: state && message.length + suffix.length <= 2000 ? message + suffix : message,
    parse(text) {
      const match = text.match(new RegExp('\\n\\[view:' + key + ':([a-f0-9]{10})\\]\\s*$'));
      return match ? {text:text.slice(0,match.index), revision:match[1]} : {text};
    },
    capture(revision, current, deliver) {
      if (!revision || !state || start?.id === revision) return;
      const deadline = performance.now() + 30000;
      function check() {
        if (!current() || performance.now() > deadline) return;
        const update = state.sceneUpdate;
        if (update?.id !== revision || performance.now() - update.time < 1200) {
          setTimeout(check, 500);
          return;
        }
        const valid = () => current() && update === state.sceneUpdate && !document.hidden;
        const next = until => takeView(state, valid, until);
        next(deadline).then(first => {
          if (first && valid()) deliver({first, next: () => next(performance.now() + 3000)});
        });
      }
      setTimeout(check,0);
    }
  };
}

// One game frame only. Never hold up a request for a suspended renderer.
const snapshots = new WeakMap();
export async function requestSnapshot(state, signal) {
  if (!state || document.hidden || signal.aborted) return;
  // Sends waiting for the same render can share the next frame.
  if (!snapshots.has(state)) {
    const frame = takeView(state, () => !document.hidden, performance.now()+350, true);
    snapshots.set(state, frame);
    frame.finally(() => snapshots.delete(state));
  }
  return snapshots.get(state);
}

function takeView(state, valid, until, sending = false) {
  return new Promise(resolve => {
    if (!valid() || state.agentFrame) return resolve(null);
    const timer = setTimeout(() => {
      if (state.agentFrame === frame) delete state.agentFrame;
      resolve(null);
    }, Math.max(0, until - performance.now()));
    // Copy only the game buffer in the render task, before WebGL discards it.
    function frame(source) {
      delete state.agentFrame;
      encodeView(source, valid, until, sending).then(resolve, () => resolve(null))
        .finally(() => clearTimeout(timer));
    }
    state.agentFrame = frame;
  });
}

async function encodeView(source, valid, until, sending) {
  if (!valid() || !source.width || !source.height || performance.now() > until) return;
  const canvas = document.createElement('canvas');
  const scale = Math.min(1,(sending ? 640 : 960)/source.width,(sending ? 384 : 640)/source.height);
  canvas.width = Math.max(1,source.width * scale);
  canvas.height = Math.max(1,source.height * scale);
  try {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    const blob = await new Promise(done => canvas.toBlob(done,'image/jpeg',sending ? .72 : .8));
    if (!blob || blob.type !== 'image/jpeg' || blob.size > 1024 * 1024 || !valid()) return;
    // Compare small colour samples so minor motion and compression noise don't count.
    const sample = document.createElement('canvas');
    sample.width = 32;
    sample.height = 20;
    const small = sample.getContext('2d');
    small.drawImage(canvas,0,0,32,20);
    const pixels = small.getImageData(0,0,32,20).data;
    if (!pixels.some((v,i) => i%4 !== 3 && v > 8)) return;
    if (sending) {
      if (blob.size > 256000) return;
      const reader = new FileReader();
      const data = await new Promise(done => {
        reader.onloadend = () => done(reader.result);
        reader.readAsDataURL(blob);
      });
      return valid() && performance.now() <= until ? data?.split(',')[1] : undefined;
    }
    const image = new Image();
    image.alt = '';
    image.src = URL.createObjectURL(blob);
    try {
      await image.decode();
      if (valid() && performance.now() <= until) return {image,pixels};
    } finally {
      URL.revokeObjectURL(image.src);
    }
  } finally {
    canvas.width = canvas.height = 0;
  }
}

function thumbnail(image) {
  const thumb = document.createElement('button');
  thumb.type = 'button';
  thumb.setAttribute('aria-label',t('chat.previewOpen','Enlarge World view'));
  thumb.append(image);
  thumb.onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'net-enlarged';
    dialog.setAttribute('aria-label',thumb.getAttribute('aria-label'));
    const close = document.createElement('button');
    close.className = 'menu-x';
    close.innerHTML = worldClose;
    close.setAttribute('aria-label',t('common.close','Close'));
    close.onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclose = () => { thumb.append(image); dialog.remove(); };
    dialog.append(image,close);
    thumb.parentElement.closest('.net-preview').append(dialog);
    dialog.showModal();
  };
  return thumb;
}

export function previewCard({first,next}, reply) {
  const card = document.createElement('section');
  card.className = 'net-preview';
  const views = document.createElement('div');
  views.className = 'net-views';
  views.append(thumbnail(first.image));
  const samples = [first.pixels];
  const question = document.createElement('strong');
  question.textContent = t('chat.previewQuestion','Do you like how this looks?');
  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = t('chat.previewAdd','Add view');
  add.onclick = async () => {
    if (add.disabled || samples.length >= 3) return;
    add.disabled = true;
    try {
      const view = await next();
      if (!view || !card.isConnected) return;
      const duplicate = samples.some(previous => {
        let difference = 0;
        for (let i=0; i<previous.length; i++) difference += Math.abs(previous[i]-view.pixels[i]);
        return difference < previous.length * 3;
      });
      if (duplicate) return;
      samples.push(view.pixels);
      views.append(thumbnail(view.image));
      views.scrollTop = views.scrollHeight;
      if (samples.length === 3) add.remove();
    } finally {
      add.disabled = false;
    }
  };
  const respond = document.createElement('button');
  respond.type = 'button';
  respond.textContent = t('chat.previewReply','Reply to @aglit');
  respond.onclick = reply;
  card.append(views,question,add,respond);
  return card;
}
