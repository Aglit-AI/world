// Regional art is streamed. Fetch only the text packs for the requested
// models, never the full collection. Keep canonical records and IDs intact.
import {locale} from '../i18n.js';

const language = new Intl.Locale(locale).language;
const packs = new Map();
function regionalText(model) {
  if (!packs.has(model)) {
    const url = new URL('../locales/' + language + '/art/' + model + '.json', import.meta.url);
    const pending = fetch(url, {signal: AbortSignal.timeout(2500)})
      .then(response => response.ok ? response.json() : null)
      .catch(() => { packs.delete(model); return null; });
    packs.set(model, pending);
  }
  return packs.get(model);
}

export async function translatedRows(rows) {
  if (language === 'en') return rows;
  return Promise.all(rows.map(async row => {
    const [id, work] = row;
    if (!work.model || !/^[a-z0-9-]+$/.test(work.model)) return row;
    const text = (await regionalText(work.model))?.[id];
    if (!text) return row;
    return [id, {
      ...work,
      hint: typeof text.hint === 'string' && text.hint.trim() ? text.hint : work.hint,
      fact: typeof text.fact === 'string' && text.fact.trim() ? text.fact : work.fact,
    }];
  }));
}
