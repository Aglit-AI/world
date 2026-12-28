// Run exclusively after the initial Play Console setup. Requires Node 20+, JDK 17 and unzip.
// The operator sets either WORLD_PLAY_ACCOUNT_HELPER (trusted Google account resolver)
// or WORLD_PLAY_SERVICE_ACCOUNT_FILE (private service account file). Never put credentials in source.
// node tools/ship/play-internal.mjs --inspect
// WORLD_VERSION=1.0 WORLD_BUILD=2 node tools/ship/play-internal.mjs /path/World.aab EXPECTED_SHA256
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash, sign } from 'node:crypto';
import { appendFileSync, fsyncSync, openSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';

const app = 'ai.aglit.aglitica';
const api = 'https://androidpublisher.googleapis.com';
const base = '/androidpublisher/v3/applications/' + app;
const oauth = 'https://oauth2.googleapis.com/token';
const { WORLD_VERSION: version, WORLD_BUILD: build, WORLD_PLAY_SERVICE_ACCOUNT_FILE: account } = process.env;
const helper = process.env.WORLD_PLAY_ACCOUNT_HELPER;
const [file, sha256] = process.argv.slice(2);
const readOnly = process.argv.length === 3 && file === '--inspect';
let phase = 'input checks', editId, journal;
function check(condition, reason) {
  if (!condition) throw Object.assign(new Error(reason), { publicMessage: reason });
}

// Read just the literal identity fields that World builds emit. Android's AAPT2
// Resources.proto defines XmlNode.element=1, XmlElement.attribute=4 and
// XmlAttribute.namespace_uri=1, name=2, value=3, compiled_item=6.
function inspectManifest(file) {
  const entry = 'base/manifest/AndroidManifest.xml';
  const unzip = args => execFileSync('unzip', args, { timeout: 10000, maxBuffer: 1024 * 1024, stdio: 'pipe' });
  check(unzip(['-Z1', file]).toString().split('\n').filter(name => name === entry).length === 1,
    'Missing or duplicate base manifest.');
  function fields(buf, number) {
    const values = [];
    let pos = 0;
    function integer() {
      let n = 0;
      for (let shift = 0; shift <= 49 && pos < buf.length; shift += 7) {
        const byte = buf[pos++];
        n += (byte & 127) * 2 ** shift;
        if (byte < 128 && Number.isSafeInteger(n)) return n;
      }
      throw Error('Malformed AAPT2 integer.');
    }
    while (pos < buf.length) {
      const tag = integer();
      let value;
      if (tag % 8 === 0) value = integer();
      else {
        check(tag % 8 === 2, 'Unsupported manifest field.');
        const length = integer();
        check(length <= buf.length - pos, 'Truncated manifest field.');
        value = buf.subarray(pos, pos + length);
        pos += length;
      }
      if (Math.floor(tag / 8) === number) values.push(value);
    }
    return values;
  }
  const one = (buf, number) => {
    const matches = fields(buf, number);
    check(matches.length === 1, 'Missing or duplicate manifest field.');
    return matches[0];
  };
  const manifest = one(unzip(['-p', file, entry]), 1);
  check(one(manifest, 3).toString() === 'manifest', 'Expected base manifest.');
  const attrs = fields(manifest, 4);
  for (const [name, expected] of Object.entries({ package: app, versionName: version, versionCode: build })) {
    const found = attrs.filter(attr => one(attr, 2).toString() === name);
    const namespace = name === 'package' ? '' : 'http://schemas.android.com/apk/res/android';
    check(found.length === 1 && fields(found[0], 1).join() === namespace &&
      one(found[0], 3).toString() === expected, 'Wrong bundle identity or version.');
    if (name === 'versionCode') {
      const primitive = one(one(found[0], 6), 7);
      check(one(primitive, 6) === Number(build), 'Compiled version code mismatch.');
    } else check(fields(found[0], 6).length === 0, 'Expected literal package and release version.');
  }
}

function inspect() {
  check(process.argv.length === 4 && isAbsolute(file) && file.endsWith('.aab') &&
    /^[a-f0-9]{64}$/.test(sha256), 'Use an absolute AAB path and the approved SHA-256.');
  check(/^\d+\.\d+(\.\d+)?$/.test(version) && /^[1-9]\d*$/.test(build) &&
    Number(build) <= 2100000000, 'Expected WORLD_VERSION and WORLD_BUILD.');
  const bytes = readFileSync(file);
  check(createHash('sha256').update(bytes).digest('hex') === sha256, 'Bundle digest mismatch.');
  phase = 'AAB signature and manifest checks';
  const report = execFileSync('jarsigner', ['-J-Duser.language=en', '-verify', file],
    { encoding: 'utf8', timeout: 30000, stdio: 'pipe' });
  check(/^jar verified\.$/m.test(report) && !/unsigned entries/i.test(report), 'Unverified signature.');
  inspectManifest(file);
  check(bytes.equals(readFileSync(file)), 'Bundle changed during inspection.');
  return bytes;
}

async function json(url, options) {
  const response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(120000) });
  check(response.ok, 'HTTP ' + response.status);
  return response.json();
}

async function authorize() {
  phase = 'Play service account authorization';
  check(Boolean(helper) !== Boolean(account) && isAbsolute(helper || account),
    'Set exactly one absolute path for WORLD_PLAY_ACCOUNT_HELPER or WORLD_PLAY_SERVICE_ACCOUNT_FILE.');
  const key = helper
    ? createRequire(import.meta.url)(realpathSync(helper)).resolveGooglePlayAccount({ env: {}, preset: 'production' })
    : JSON.parse(readFileSync(realpathSync(account), 'utf8'));
  check(key.type === 'service_account' && key.client_email && key.private_key, 'Expected a service account.');
  const encode = object => Buffer.from(JSON.stringify(object)).toString('base64url');
  const iat = Math.floor(Date.now() / 1000);
  const claim = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
    iss: key.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: oauth, iat, exp: iat + 900
  });
  const assertion = claim + '.' + sign('RSA-SHA256', Buffer.from(claim), key.private_key).toString('base64url');
  const auth = await json(oauth, { method: 'POST', body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion
  }) });
  check(auth.access_token && auth.token_type === 'Bearer', 'No Play access token.');
  return auth.access_token;
}

function checkpoint(step) {
  phase = step;
  appendFileSync(journal, JSON.stringify({ step, app, version, build, sha256, editId, time: Date.now() }) + '\n');
  fsyncSync(journal);
}

async function main() {
  const bytes = readOnly ? null : inspect();
  const token = await authorize();
  const play = (path, method = 'GET', data) => {
    const binary = Buffer.isBuffer(data);
    return json(api + (binary ? '/upload' : '') + base + path, {
      method, body: binary ? data : JSON.stringify(data),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': binary ? 'application/octet-stream' : 'application/json' }
    });
  };
  phase = 'internal track access and conflicts';
  const summaries = await play('/tracks/internal/releases');
  if (readOnly) {
    const releases = (summaries.releases ?? []).map(r => ({
      state: r.releaseLifecycleState, codes: (r.activeArtifacts ?? []).map(a => a.versionCode)
    }));
    console.log(JSON.stringify({ app, track: 'internal', releases }));
    return;
  }
  // Accept the first internal draft or an older World pipeline draft. Recheck before
  // uploading anything and preserve its notes and targeting.
  const draftsBefore = (summaries.releases ?? []).filter(r => r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_DRAFT');
  const priorCode = String(draftsBefore[0]?.activeArtifacts?.[0]?.versionCode ?? '');
  const priorName = draftsBefore[0]?.releaseName;
  const ownedDraft = draftsBefore.length === 1 && draftsBefore[0].activeArtifacts?.length === 1 &&
    /^[1-9]\d*$/.test(priorCode) && Number(priorCode) < Number(build) &&
    (priorCode === '1' || (/^World \d+\.\d+(?:\.\d+)? \(\d+\)$/.test(priorName) &&
      priorName.endsWith(' (' + priorCode + ')')));
  check((summaries.releases ?? []).every(r => r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_PUBLISHED' ||
      (ownedDraft && r === draftsBefore[0])),
    'Pending internal release. Inspect Play Console.');

  // Never replay an ambiguous edit, upload or commit. Leave the original receipt available for reconciliation.
  phase = 'exclusive release receipt next to the AAB';
  journal = openSync(file + '.play-internal.jsonl', 'wx', 0o600);
  checkpoint('create edit');
  const created = await play('/edits', 'POST', {});
  check(/^[A-Za-z0-9_-]+$/.test(created.id || ''), 'Missing edit ID.');
  editId = created.id;
  const edit = '/edits/' + editId;
  checkpoint('check existing releases');
  const track = edit + '/tracks/internal';
  const { tracks } = await play(edit + '/tracks');
  const internal = tracks.filter(t => t.track === 'internal');
  const existing = (internal[0]?.releases ?? []).filter(r => r.status === 'draft');
  check(internal.length === 1 && existing.length === draftsBefore.length &&
    tracks.every(t => (t.releases ?? []).every(r =>
      (r.status === 'completed' && r.versionCodes?.length && r.versionCodes.every(code => Number(code) < Number(build))) ||
      (ownedDraft && t === internal[0] && r === existing[0] && r.versionCodes?.length === 1 && r.versionCodes[0] === priorCode &&
        (priorCode === '1' || r.name === priorName)))),
    'Conflicting Play release or missing internal track.');
  const active = (internal[0].releases ?? []).filter(r => r.status === 'completed');
  const prior = await play(edit + '/bundles');
  check((prior.bundles ?? []).every(b => b.versionCode < Number(build)), 'Existing or newer Play build.');

  checkpoint('upload bundle');
  const bundle = await play(edit + '/bundles?uploadType=media', 'POST', bytes);
  check(bundle.versionCode === Number(build) && bundle.sha256 === sha256, 'Play did not confirm the exact bundle.');
  checkpoint('stage internal draft');
  const draft = { ...existing[0], name: 'World ' + version + ' (' + build + ')', versionCodes: [build], status: 'draft' };
  await play(track, 'PUT', { track: 'internal', releases: [...active, draft] });
  const staged = await play(track);
  const drafts = staged.releases?.filter(r => r.status === 'draft');
  check(staged.track === 'internal' && drafts?.length === 1 && drafts[0].versionCodes?.length === 1 &&
    drafts[0].versionCodes[0] === build && staged.releases.length === active.length + 1 &&
    active.every(r => staged.releases.some(s => s.status === 'completed' &&
      JSON.stringify(s.versionCodes) === JSON.stringify(r.versionCodes))), 'Conflicting staged releases.');
  checkpoint('validate draft');
  await play(edit + ':validate', 'POST');
  checkpoint('commit internal draft');
  // Play rejects changesNotSentForReview on automatic review accounts.
  // The track release stays a draft. Never interrupt a pending review.
  const saved = await play(edit + ':commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW', 'POST');
  check(saved.id === editId, 'Unconfirmed edit commit.');
  checkpoint('committed');
  const final = await play('/tracks/internal/releases');
  check(final.releases?.some(r => r.releaseLifecycleState === 'RELEASE_LIFECYCLE_STATE_DRAFT' &&
    r.activeArtifacts?.length === 1 && r.activeArtifacts[0].versionCode === Number(build)),
    'Committed edit, but the draft is not yet confirmed. Inspect Play Console without replaying.');
  checkpoint('confirmed');
  console.log(JSON.stringify({ app, version, build, sha256, editId, track: 'internal', status: 'draft' }));
}

main().catch(error => {
  // Parse errors and API bodies can contain credentials. Never echo them.
  const detail = error.publicMessage || 'Check the local tools, account and permissions.';
  console.error('World Play stopped during ' + phase + '. ' + detail);
  if (journal !== undefined) console.error('Inspect the saved receipt and Play Console before any further action.');
  process.exitCode = 1;
});
