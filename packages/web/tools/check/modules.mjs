// Checks that the game's files fit together: every module parses, every import points at a file that exists, and every
// imported name is exported by that file. The Dev server runs this before it switches to newer files; teams can run it too:
//   node tools/check/modules.mjs            (prints each problem as file:line  message, exits 1 when there is one)
// Plain Node, no packages and no flags. It reads the code as text and never runs it.
import vm from 'node:vm';
import path from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const IMPORT = /^[ \t]*import\s*(?:([\w$]+)\s*,?\s*)?(?:\*\s*as\s+([\w$]+)\s*)?(?:\{([^}]*)\}\s*)?(?:from\s*)?(['"])([^'"\n]+)\4[ \t]*;?/gm;
const REEXPORT = /^[ \t]*export\s*(?:\*\s*(?:as\s+([\w$]+)\s*)?|\{([^}]*)\}\s*)from\s*(['"])([^'"\n]+)\3[ \t]*;?/gm;
const EXPORT_LIST = /^[ \t]*export\s*\{([^}]*)\}[ \t]*;?/gm;
const EXPORT_DECL = /^[ \t]*export\s+(?:async\s+)?(?:function\s*\*?\s*|class\s+|const\s+|let\s+|var\s+)([\w$]+)/gm;
const DYNAMIC = /\bimport\s*\(\s*(['"`])([^'"`\n]+)\1\s*\)/g;
const lineAt = (text, i) => { let n = 1; for (let k = text.indexOf('\n'); k >= 0 && k < i; k = text.indexOf('\n', k + 1)) n++; return n; };
const blank = (s) => s.replace(/[^\n]/g, '');
const names = (list) => String(list || '').replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').split(',').map((s) => s.trim()).filter(Boolean)
  .map((s) => { const m = /^([\w$]+|'[^']*'|"[^"]*")(?:\s+as\s+([\w$]+|'[^']*'|"[^"]*"))?$/.exec(s); return m ? { from: m[1].replace(/['"]/g, ''), as: (m[2] || m[1]).replace(/['"]/g, '') } : null; })
  .filter(Boolean);

const cache = new Map();          // path -> { text, info }: unchanged files are read once
function study(file, text) {
  const was = cache.get(file); if (was && was.text === text) return was.info;
  const info = { imports: [], exports: new Set(), stars: [], dynamic: [], loose: false, syntax: null };
  let code = text;
  code = code.replace(REEXPORT, (all, as, list, _q, spec, at) => {
    const line = lineAt(text, at);
    if (list !== undefined) { const ns = names(list); for (const n of ns) info.exports.add(n.as); info.imports.push({ spec, line, names: ns.map((n) => n.from), all }); }
    else if (as) { info.exports.add(as); info.imports.push({ spec, line, names: [] }); }
    else info.stars.push({ spec, line });
    return blank(all);
  });
  code = code.replace(IMPORT, (all, def, ns, list, _q, spec, at) => {
    const want = []; if (def) want.push('default'); for (const n of names(list)) want.push(n.from);
    info.imports.push({ spec, line: lineAt(text, at), names: want }); void ns; return blank(all);
  });
  code = code.replace(EXPORT_LIST, (all, list) => { for (const n of names(list)) info.exports.add(n.as); return blank(all); });
  for (const m of code.matchAll(EXPORT_DECL)) info.exports.add(m[1]);
  if (/^[ \t]*export\s+default\b/m.test(code)) info.exports.add('default');
  code = code.replace(/^([ \t]*)export\s+default\s+/gm, '$1void ').replace(/^([ \t]*)export\s+(?=(?:async|function|class|const|let|var)\b)/gm, '$1await 0; ')   // await: an export that slipped into another function must not parse
    .replace(/\bimport\.meta\b/g, '__import_meta');
  for (const m of text.matchAll(DYNAMIC)) if (m[1] !== '`' || !m[2].includes('${')) info.dynamic.push({ spec: m[2], line: lineAt(text, m.index) });
  // A module that loads others through a variable (home, the Creator) lists them as strings: each listed file must exist.
  if (/\bimport\s*\(\s*[\w$.[\]]+\s*\)/.test(text)) {
    info.loose = true; const bare = text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');   // not the comments
    for (const m of bare.matchAll(/(['"])(\.\.?\/[\w./-]+\.js)\1/g)) info.dynamic.push({ spec: m[2], line: lineAt(bare, m.index) });
  }
  try { new vm.Script('"use strict";(async function(){\n' + code + '\n})', { filename: file, lineOffset: -1 }); }
  catch (err) { const m = /:(\d+)\n/.exec(String(err.stack)); info.syntax = { line: m ? Number(m[1]) : 0, msg: String(err.message) }; }
  cache.set(file, { text, info }); return info;
}

function importMap(html) {
  const m = /<script\s+type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/i.exec(html || ''); if (!m) return [];
  try { return Object.keys(JSON.parse(m[1]).imports || {}); } catch { return null; }
}

/**
 * files: Map of 'index.html' / 'src/...' (forward slashes) -> text. Returns [{ file, line, msg, key }]; key leaves out the line,
 * so a problem that was already there before an edit can be told apart from a new one. scope picks the files to check (the
 * others are still looked up when imported); the page is checked when index.html is among the files.
 */
export function checkFiles(files, { scope = (f) => f.startsWith('src/') && !f.startsWith('src/characters/tools/') } = {}) {
  const out = [], add = (file, line, msg, dependency) => out.push({ file, line, msg, dependency, key: file + ' | ' + msg });
  const text = (f) => { const t = files.get(f); return t === undefined ? undefined : String(t); };
  const html = text('index.html'), mapped = importMap(html);
  if (html !== undefined) {
    if (mapped === null) add('index.html', 0, 'the import map is not valid JSON');
    for (const m of html.matchAll(/\b(?:src|href)=["']((?:\.\/)?src\/[^"'?#]+)/g)) { const f = m[1].replace(/^\.\//, ''); if (!files.has(f)) add('index.html', lineAt(html, m.index), 'refers to ' + f + ', which does not exist', f); }
  }
  const resolve = (from, spec) => {
    if (from.startsWith('../server/') && spec.startsWith('#game/')) return { file: 'src/' + spec.slice(6) };
    if (/^(?:https?:|data:|blob:|node:)/.test(spec)) return { skip: true };
    if (spec.startsWith('/')) return { file: path.posix.normalize(spec.slice(1)).split(/[?#]/)[0] };
    if (spec.startsWith('./') || spec.startsWith('../')) return { file: path.posix.normalize(path.posix.join(path.posix.dirname(from), spec)).split(/[?#]/)[0] };
    if ((mapped || []).some((k) => spec === k || (k.endsWith('/') && spec.startsWith(k)))) return { skip: true };
    return { bad: 'imports "' + spec + '", which is neither a relative path nor in the import map' };
  };
  const exportsOf = (file, seen = new Set()) => {
    if (seen.has(file)) return new Set(); seen.add(file);
    const t = text(file); if (t === undefined) return new Set();
    const info = study(file, t), all = new Set(info.exports);
    for (const s of info.stars) { const r = resolve(file, s.spec); if (r.file) for (const n of exportsOf(r.file, seen)) if (n !== 'default') all.add(n); }
    return all;
  };
  const roughly = (file, name) => new RegExp('^[ \\t]*export\\b[^\\n]*\\b' + name.replace(/\$/g, '\\$') + '\\b', 'm').test(text(file) || '');
  for (const [file, raw] of files) {
    if (!scope(file)) continue;
    if (file.endsWith('.json')) { try { JSON.parse(String(raw)); } catch (err) { add(file, 0, 'is not valid JSON: ' + err.message); } continue; }
    if (!/\.m?js$/.test(file)) continue;
    const info = study(file, String(raw));
    if (info.syntax) add(file, info.syntax.line, 'does not parse: ' + info.syntax.msg);
    for (const im of [...info.imports, ...info.stars]) {
      const r = resolve(file, im.spec); if (r.skip) continue;
      if (r.bad) { add(file, im.line, r.bad, 'index.html'); continue; }
      if (!files.has(r.file)) { add(file, im.line, 'imports ' + im.spec + ', which does not exist', r.file); continue; }
      if (!/\.m?js$/.test(r.file) || !im.names || !im.names.length) continue;
      const have = exportsOf(r.file);
      for (const n of im.names) if (!have.has(n) && !(n !== 'default' && roughly(r.file, n))) add(file, im.line, 'imports "' + n + '" from ' + im.spec + ', which does not export it', r.file);
    }
    for (const d of info.dynamic) { const r = resolve(file, d.spec); if (r.file && !files.has(r.file)) add(file, d.line, 'loads ' + d.spec + ' later, which does not exist', r.file); }
  }
  return out;
}

/** Every file `starts` load, following relative imports (src/ ones too): Map of file -> text, or undefined when it is missing. */
export function closure(root, starts, { snapshot, followDynamic } = {}) {
  const seen = new Map(), todo = [...starts];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue;
    let t;
    if (snapshot) t = snapshot.get(f);
    else try { t = readFileSync(path.join(root, ...f.split('/')), 'utf8'); } catch { /* missing */ }
    seen.set(f, t); if (t === undefined || !/\.m?js$/.test(f)) continue;
    const info = study(f, t);
    const dynamic = followDynamic ? info.dynamic.filter(im => followDynamic(f, im.spec)) : info.dynamic;
    for (const im of [...info.imports, ...info.stars, ...dynamic]) {
      if (f.startsWith('../server/') && im.spec.startsWith('#game/')) todo.push('src/' + im.spec.slice(6));
      else if (im.spec.startsWith('./') || im.spec.startsWith('../')) todo.push(path.posix.normalize(path.posix.join(path.posix.dirname(f), im.spec)));
    }
  }
  return seen;
}

// Include the browser modules served directly from assets/vendor alongside
// the source files. Keep nested third-party packages behind the import map.
export function includeVendorModules(root, files) {
  const dir = path.join(root, 'assets', 'vendor');
  let entries;
  try { entries = readdirSync(dir, {withFileTypes:true}); }
  catch (e) { if (e.code === 'ENOENT') return; throw e; }
  for (const e of entries) {
    if (e.isFile() && !e.name.startsWith('.') && /\.m?js$/.test(e.name))
      files.set('assets/vendor/' + e.name, readFileSync(path.join(dir, e.name), 'utf8'));
  }
}

/** Read the same module paths that Dev validates. */
export function readTree(root, { keep = (rel) => /\.(?:js|json|css|html|md|txt)$/i.test(rel) } = {}) {
  const files = new Map();
  try { files.set('index.html', readFileSync(path.join(root, 'index.html'), 'utf8')); } catch { /* reported as missing */ }
  const walk = (rel) => { for (const e of readdirSync(path.join(root, ...rel.split('/')), { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue; const r = rel + '/' + e.name;
    if (e.isDirectory()) walk(r); else if (e.isFile() && keep(r)) files.set(r, readFileSync(path.join(root, ...r.split('/')), 'utf8'));
  } };
  walk('src'); includeVendorModules(root, files); return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
  const files = readTree(root), problems = checkFiles(files);
  if (!files.has('index.html')) problems.unshift({ file: 'index.html', line: 0, msg: 'index.html is missing' });
  for (const p of problems) console.log(p.file + ':' + p.line + '  ' + p.msg);
  console.log(problems.length ? problems.length + ' problem(s) in ' + files.size + ' files' : 'all ' + files.size + ' files fit together');
  process.exitCode = problems.length ? 1 : 0;
}
