// An at-sign always reserves the line for one person. The server runs this
// same parser before filtering and never falls back to a larger audience.
// Names with spaces use the complete @First Last#tag form.
const handle = /(?:^|\s)[@＠]([\p{L}\p{N}\p{M}'._-]+(?: [\p{L}\p{N}\p{M}'._-]+)*#[\w-]{1,12}|[\p{L}\p{N}\p{M}'._-]+)(?=$|\s|[,:!?])/u;
export function mention(text) {
  if (!/[@＠]/u.test(text)) return null;
  const m = handle.exec(text);
  if (!m || /[@＠]/u.test(text.slice(m.index + m[0].length)) || /[@＠]/u.test(text.slice(0, m.index)))
    return { error: 'Use @Lucas for the guide or one @Name#TAG for a player.' };
  const body = (text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length).replace(/^[,:]\s*/, '')).trim();
  if (/^lucas$/i.test(m[1])) return { guide: true, body };
  if (!m[1].includes('#')) return { error: 'Include their tag, like @Alex#TRAV.' };
  return { name: m[1], body };
}
