// Regional art is streamed. Fetch only the text packs for the requested
// models, never the full collection. Keep canonical records and IDs intact.
import {locale} from '../../../i18n.js';

const language = new Intl.Locale(locale).language;
const packs = new Map();
function regionalText(model) {
  // An atlas search or a long trip can cross thousands of regions.
  // Keep the last 24 translation packs, just like the art page cache.
  const cached = packs.get(model);
  if (cached) {
    packs.delete(model);
    packs.set(model, cached);
    return cached;
  }
  const url = new URL('../../../locales/' + language + '/art/' + model + '.json', import.meta.url);
  const pending = fetch(url, {signal: AbortSignal.timeout(2500)})
    .then(response => response.ok ? response.json() : null)
    .catch(() => {
      if (packs.get(model) === pending) packs.delete(model);
      return null;
    });
  packs.set(model, pending);
  if (packs.size > 24) packs.delete(packs.keys().next().value);
  return pending;
}

export async function translatedRows(rows, signal) {
  if (language === 'en' || !rows.length) return rows;
  const translated = new Map();
  for (const [, work] of rows) {
    if (work.model && /^[a-z0-9-]+$/.test(work.model)) translated.set(work.model, null);
  }
  // A sparse result can have a different language pack for each hit.
  const jobs = [...translated.keys()];
  async function worker() {
    while (jobs.length) {
      signal?.throwIfAborted();
      const model = jobs.shift();
      translated.set(model, await regionalText(model));
    }
  }
  await Promise.all(Array.from({length: Math.min(3, jobs.length)}, worker));
  signal?.throwIfAborted();
  return rows.map(row => {
    const [id, work] = row;
    const text = translated.get(work.model)?.[id];
    if (!text) return row;
    return [id, {
      ...work,
      hint: typeof text.hint === 'string' && text.hint.trim() ? text.hint : work.hint,
      fact: typeof text.fact === 'string' && text.fact.trim() ? text.fact : work.fact,
    }];
  });
}
