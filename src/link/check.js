// =============================================================================
// Aglit World — link/check.js
// A small, strict checker for the tool schemas in tools.js. Run by the server before a call is relayed, and again in the tab
// before anything is changed. Pure: no DOM, no node. Supports only what tools.js uses, and refuses anything it does not know.
// =============================================================================

const MAX_DEPTH = 8;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** null when `value` fits `schema`, otherwise one short sentence that says where and why. */
export function check(schema, value, path = 'input', depth = 0) {
  if (depth > MAX_DEPTH) return path + ' is nested too deeply.';
  const t = schema.type;
  if (schema.enum && !schema.enum.includes(value)) return path + ' must be one of: ' + schema.enum.slice(0, 12).join(', ') + (schema.enum.length > 12 ? ', ...' : '') + '.';
  if (t === 'string') {
    if (typeof value !== 'string') return path + ' must be text.';
    const n = [...value].length; if (schema.minLength !== undefined && n < schema.minLength) return path + ' is too short.'; if (schema.maxLength !== undefined && n > schema.maxLength) return path + ' is longer than ' + schema.maxLength + ' characters.';
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) return path + ' has characters that are not allowed.';
    return null;
  }
  if (t === 'integer' || t === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || (t === 'integer' && !Number.isInteger(value))) return path + ' must be ' + (t === 'integer' ? 'a whole number.' : 'a number.');
    if (schema.minimum !== undefined && value < schema.minimum) return path + ' must be at least ' + schema.minimum + '.'; if (schema.maximum !== undefined && value > schema.maximum) return path + ' must be at most ' + schema.maximum + '.';
    return null;
  }
  if (t === 'boolean') return typeof value === 'boolean' ? null : path + ' must be true or false.';
  if (t === 'array') {
    if (!Array.isArray(value)) return path + ' must be a list.';
    if (schema.minItems !== undefined && value.length < schema.minItems) return path + ' needs at least ' + schema.minItems + ' entries.'; if (schema.maxItems !== undefined && value.length > schema.maxItems) return path + ' may have at most ' + schema.maxItems + ' entries.';
    if (schema.items) for (let i = 0; i < value.length; i++) { const e = check(schema.items, value[i], path + '[' + i + ']', depth + 1); if (e) return e; }
    return null;
  }
  if (t === 'object') {
    if (!plain(value)) return path + ' must be an object.';
    if (schema.free) return Object.keys(value).length <= (schema.maxProperties || 64) ? null : path + ' has too many fields.';     // checked again by a dedicated checker (own designs)
    const props = schema.properties || {};
    for (const k of Object.keys(value)) if (!own(props, k)) return path + ' has an unknown field "' + String(k).slice(0, 24).replace(/[^\w-]/g, '?') + '".';
    for (const k of schema.required || []) if (!own(value, k)) return path + '.' + k + ' is missing.';
    for (const k of Object.keys(value)) { const e = check(props[k], value[k], path + '.' + k, depth + 1); if (e) return e; }
    return null;
  }
  return path + ' cannot be checked.';
}

/** The schema as sent to clients: the private `free` marker becomes plain JSON Schema. */
export function published(schema) {
  if (!schema || typeof schema !== 'object') return schema;
  if (Array.isArray(schema)) return schema.map(published);
  const o = {};
  for (const [k, v] of Object.entries(schema)) { if (k === 'free') continue; o[k] = k === 'enum' || k === 'required' ? v : published(v); }
  if (schema.type === 'object' && !schema.free) o.additionalProperties = false;
  return o;
}
