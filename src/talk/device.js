// Only already-installed models qualify. Never download a model or send a prompt over the network.
import { locale } from '../i18n.js';

const options = { expectedOutputs: [{ type: 'text', languages: [locale.split('-')[0] === 'es' ? 'es' : 'en'] }] };
let provider = null, checking, sequence = 0, retryAfter = 0;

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
export const available = () => provider !== null &&
  (!provider.browser || (provider.browser === window.LanguageModel && supportsPrompt(provider.browser)));

function androidCall(bridge, prompt, signal) {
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
    bridge.postMessage(JSON.stringify({ id, prompt }));
  });
}

async function detect(signal) {
  if (!window.isSecureContext || !window.AbortSignal?.timeout || !AbortSignal.any) return null;
  const apple = window.webkit?.messageHandlers?.worldModel;
  const android = window.worldModel;
  if (apple && await apple.postMessage('') === 'ready') return prompt => apple.postMessage(prompt);
  if (android && await androidCall(android, '', signal) === 'ready')
    return (prompt, signal) => androidCall(android, prompt, signal);
  const api = window.LanguageModel;
  const status = supportsPrompt(api) ? await api.availability(options) : 'missing';
  if (document.getElementById('dev-version')) console.info('[NPC] Prompt API:', status);
  if (status === 'available') {
    const run = async (prompt, signal) => {
      if (await api.availability(options) !== 'available') throw Error('Unavailable');
      const session = await api.create({ ...options, signal });
      try { return await session.prompt(prompt, { signal }); }
      finally { session.destroy?.(); }
    };
    run.browser = api;
    return run;
  }
  return null;
}

export function check() {
  if (performance.now() < retryAfter || !window.AbortSignal?.timeout) return Promise.resolve(false);
  const signal = AbortSignal.timeout(8000);
  return checking ??= bounded(detect(signal), signal).catch(() => null).then(result => {
    provider = performance.now() < retryAfter ? null : result;
    checking = null;
    return available();
  });
}

export async function generate(prompt, signal = AbortSignal.timeout(45000)) {
  if (!available() || prompt.length > 4096) throw Error('Unavailable');
  signal.throwIfAborted();
  const result = await bounded(provider(prompt, signal), signal);
  if (!result?.trim()) throw Error('Empty reply');
  return result.trim();
}

// A browser session belongs to one conversation. Prepare the character while the player reads.
export function prepareChat(context) {
  const api = provider?.browser;
  if (!api || !available()) return null;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const session = (async () => {
    if (await api.availability(options) !== 'available') return null;
    signal.throwIfAborted();
    return api.create({ ...options, signal, initialPrompts: [{ role: 'system', content: context }] });
  })().catch(() => null);
  return {
    close() {
      lifetime.abort();
      session.then(model => model?.destroy?.()).catch(() => {});
    },
    async reply(text, cancel, show) {
      const model = await bounded(session, cancel);
      cancel.throwIfAborted();
      if (!model) return null;
      if (typeof model.promptStreaming !== 'function') return bounded(model.prompt(text, { signal: cancel }), cancel);
      let answer = '';
      const stream = model.promptStreaming(text, { signal: cancel });
      for await (const chunk of stream) {
        cancel.throwIfAborted();
        answer += chunk;
        if (answer.trim()) show(answer);
        if (answer.length >= 500) break;
      }
      return answer;
    }
  };
}
