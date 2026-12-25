// An at-sign always reserves the line for one person. The server runs this
// same parser before filtering and never falls back to a larger audience.
// Names with spaces use the complete @First Last#tag form.
const handle = /(?:^|\s)[@＠]([\p{L}\p{N}\p{M}'._-]+(?: [\p{L}\p{N}\p{M}'._-]+)*#[\w-]{1,12}|[\p{L}\p{N}\p{M}'._-]+)(?=$|\s|[,:!?])/u;
export function mention(text) {
  if (!/[@＠]/u.test(text)) return null;
  const m = handle.exec(text);
  if (!m || /[@＠]/u.test(text.slice(m.index + m[0].length)) || /[@＠]/u.test(text.slice(0, m.index)))
    return { error: 'Use one @name or @Full Name#tag for a private message.' };
  const body = (text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length).replace(/^[,:]\s*/, '')).trim();
  return { name: m[1], body };
}
