// Browser display only. No game state, account, storage, or translation service.
// Explicit imports keep language preferences out of paths and English startup cheap.
const catalogs = { es: () => import('./locales/es.js') };
function preferences() {
  if (typeof document === 'undefined') return [];
  const languages = [...(navigator.languages || []), navigator.language];
  // Reproducible local QA without changing a player's browser preferences.
  const guestPreview = location.origin === 'https://world.dev.aglit.ai' &&
    window !== window.top && window.name === 'world-guest-qa' && window.credentialless === true;
  if (guestPreview || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    languages.unshift(new URLSearchParams(location.search).get('lang'));
  }
  return languages;
}

function select(tags, available=catalogs) {
  for (const tag of tags) {
    if (!tag) continue;
    try {
      const locale = new Intl.Locale(tag);
      for (const key of [locale.baseName, locale.language]) {
        if (key === 'en' || Object.hasOwn(available, key)) return [key, locale.toString()];
      }
    } catch { /* Ignore malformed host WebView language tags. */ }
  }
  return ['en', 'en'];
}
const tags=preferences();
const [language, requested] = select(tags);
// Local names may have native spellings before a full UI catalog exists.
// Respect the first supported display preference, including explicit English.
export const placeLanguage=select(tags,{...catalogs,ja:true,zh:true})[0];
let messages;
if (language !== 'en') {
  try { messages = (await catalogs[language]()).default; }
  catch (error) { console.warn('World language pack unavailable, using English.', error); }
}
export const locale = language === 'en' || messages ? requested : 'en';
messages ||= {};
if (typeof document !== 'undefined') {
  const html = document.documentElement;
  html.lang = locale;
  const tag = new Intl.Locale(locale);
  html.dir = tag.getTextInfo?.().direction || tag.textInfo?.direction || 'ltr';
}

const numbers = new Intl.NumberFormat(locale);
const plurals = new Intl.PluralRules(locale);
const english = new Intl.PluralRules('en');
export function number(value, options) {
  return (options ? new Intl.NumberFormat(locale, options) : numbers).format(value);
}
function variant(entry, rule, count) {
  if (!entry || typeof entry === 'string') return entry;
  return entry?.[rule.select(count)] || entry?.other;
}

// Always returns plain text. Substitution is single-pass, including for names
// that contain braces. Only the caller knows whether the destination needs escaping.
export function t(key, source, values) {
  const entry = Object.hasOwn(messages, key) ? messages[key] : null;
  const template = variant(entry, plurals, values?.count) || variant(source, english, values?.count);
  if (!values || !template) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    if (!Object.hasOwn(values, name)) return match;
    const value = values[name];
    return typeof value === 'number' ? number(value) : String(value);
  });
}

export function localize(group, id, record, fields) {
  const copy = { ...record };
  for (const field of fields) {
    if (typeof record[field] === 'string') copy[field] = t(group + '.' + id + '.' + field, record[field]);
  }
  return copy;
}

const entities = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
export function htmlText(...args) {
  return t(...args).replace(/[&<>"']/g, ch => entities[ch]);
}
