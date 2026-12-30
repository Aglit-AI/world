// Only ready local models can answer. Downloads start exclusively from Settings.
import { locale } from '../i18n.js';

const options = { expectedOutputs: [{ type: 'text', languages: [locale.split('-')[0] === 'es' ? 'es' : 'en'] }] };
let provider = null, checking, sequence = 0, retryAfter = 0;

const apple = window.webkit?.messageHandlers?.worldModel;
const android = window.worldModel;
const native = !!(apple || android);
export const replyActivity = apple ? 'npc_apple' : android ? 'npc_android' : 'npc_browser';
const key = 'world.smartConvo.' + (native ? 'native' : 'web');
let enabled = native;
export const isEnabled = () => enabled;
export const browserChat = !native;
let activeRequest;
function releaseBrowser() {
  activeRequest?.abort();
  activeRequest = null;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseBrowser(); });
window.addEventListener('pagehide', releaseBrowser);
try {
  const saved = localStorage.getItem(key);
  if (saved !== null) enabled = saved === 'on';
} catch { /* Keep the platform default when storage is blocked. */ }

export function enable(value) {
  enabled = value;
  if (!enabled) { provider = null; releaseBrowser(); }
  retryAfter = 0;
  try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* Session only. */ }
}

function bounded(promise, signal) {
  return new Promise((resolve, reject) => {
    const cancel = () => reject(signal.reason);
    if (signal.aborted) return cancel();
    signal.addEventListener('abort', cancel, { once: true });
    Promise.resolve(promise).then(resolve, reject).finally(() => signal.removeEventListener('abort', cancel));
  });
}

// A device can still advertise readiness after the model process fails.
export function suspend() {
  provider = null;
  retryAfter = performance.now() + 60000;
}
function supportsPrompt(api) {
  return typeof api?.availability === 'function' && typeof api.create === 'function' &&
    typeof api.prototype?.prompt === 'function';
}

// Also reject a stale cached result if the page loses the browser API.
export const available = () => enabled && provider !== null &&
  (!provider.browser || (provider.browser === window.LanguageModel && supportsPrompt(provider.browser)));

function androidCall(bridge, prompt, signal, download = false) {
  return new Promise(resolve => {
    const id = ++sequence;
    const finish = value => {
      bridge.removeEventListener('message', receive);
      signal.removeEventListener('abort', cancel);
      resolve(value);
    };
    const receive = event => {
      if (event.data.startsWith(id + ':')) finish(event.data.slice(String(id).length + 1));
    };
    const cancel = () => finish('');
    signal.throwIfAborted();
    bridge.addEventListener('message', receive);
    signal.addEventListener('abort', cancel, { once: true });
    bridge.postMessage(JSON.stringify({ id, prompt, download }));
  });
}

async function statusOf(signal) {
  if (!window.isSecureContext || !window.AbortSignal?.timeout || !AbortSignal.any) return 'unavailable';
  if (apple) return await apple.postMessage('') === 'ready' ? 'available' : 'unavailable';
  if (android) {
    const state = await androidCall(android, '', signal);
    return state === 'ready' ? 'available' : state;
  }
  const api = window.LanguageModel;
  return supportsPrompt(api) ? api.availability(options) : 'unavailable';
}

// Settings may inspect availability while turned off, without creating a session.
export async function modelStatus() {
  if (!window.AbortSignal?.timeout) return 'unavailable';
  const signal = AbortSignal.timeout(8000);
  return bounded(statusOf(signal), signal).catch(() => 'unavailable');
}

export async function downloadModel(progress) {
  const signal = AbortSignal.timeout(15 * 60 * 1000);
  if (android) {
    const result = await androidCall(android, '', signal, true);
    if (result !== 'ready' && result !== 'downloading') throw Error('Download failed');
  } else {
    // Call create directly inside the click to preserve browser user activation.
    const session = await window.LanguageModel.create({ ...options, signal, monitor(m) {
      m.addEventListener('downloadprogress', event => progress(Math.round(event.loaded * 100)));
    } });
    session.destroy?.();
  }
}

async function detect(signal) {
  if (await statusOf(signal) !== 'available') return null;
  if (apple) return prompt => apple.postMessage(prompt);
  if (android) return (prompt, signal) => androidCall(android, prompt, signal);
  const api = window.LanguageModel;
  if (supportsPrompt(api)) {
    // The caller supplies recent turns. Never hold a browser session between messages.
    const run = async (prompt, cancel, show) => {
      if (document.hidden || activeRequest) throw Error('Unavailable');
      const request = activeRequest = new AbortController();
      const signal = AbortSignal.any([cancel, request.signal]);
      let session;
      try {
        if (await api.availability(options) !== 'available') throw Error('Unavailable');
        signal.throwIfAborted();
        session = await api.create({ ...options, signal });
        if (!show || typeof session.promptStreaming !== 'function') return await session.prompt(prompt, { signal });
        let answer = '';
        for await (const chunk of session.promptStreaming(prompt, { signal })) {
          signal.throwIfAborted();
          answer += chunk;
          if (answer.trim()) show(answer);
          if (answer.length >= 500) break;
        }
        return answer;
      } finally {
        if (activeRequest === request) activeRequest = null;
        session?.destroy?.();
      }
    };
    run.browser = api;
    return run;
  }
  return null;
}

export function check() {
  if (!enabled || performance.now() < retryAfter || !window.AbortSignal?.timeout) return Promise.resolve(false);
  const signal = AbortSignal.timeout(8000);
  return checking ??= bounded(detect(signal), signal).catch(() => null).then(result => {
    provider = !enabled || performance.now() < retryAfter ? null : result;
    checking = null;
    return available();
  });
}

export async function generate(prompt, signal = AbortSignal.timeout(45000), show) {
  if (!available() || prompt.length > 4096) throw Error('Unavailable');
  signal.throwIfAborted();
  const result = await bounded(provider(prompt, signal, show), signal);
  if (!result?.trim()) throw Error('Empty reply');
  return result.trim();
}
