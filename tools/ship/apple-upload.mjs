// Upload an already verified World export once. Store review and tester assignment are separate.
import { createHash, createPrivateKey, sign } from 'node:crypto';
import { closeSync, fsyncSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, isAbsolute } from 'node:path';

const [platform, file, digest] = process.argv.slice(2);
const { WORLD_VERSION: version, WORLD_BUILD: build, WORLD_ASC_APP: app,
  ASC_KEY_ID: key, ASC_ISSUER_ID: issuer, ASC_KEY_PATH: keyFile } = process.env;
const bundle = 'ai.aglit.aglitica';
const kind = platform === 'macos' ? 'MAC_OS' : 'IOS';
if (!['ios', 'macos'].includes(platform) || !isAbsolute(file) ||
    !file.endsWith(platform === 'macos' ? '.pkg' : '.ipa') ||
    !/^\d+\.\d+(\.\d+)?$/.test(version) || !/^[1-9]\d*$/.test(build) ||
    !/^\d+$/.test(app) || !key || !issuer || !keyFile || !isAbsolute(keyFile)) {
  throw Error('Check the World release identity and App Store Connect operator configuration.');
}

async function query(route) {
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const iat = Math.floor(Date.now()/1000) - 5;
  const value = encode({ alg: 'ES256', kid: key, typ: 'JWT' }) + '.' +
    encode({ iss: issuer, iat, exp: iat+300, aud: 'appstoreconnect-v1' });
  const signature = sign('sha256', Buffer.from(value), {
    key: createPrivateKey(readFileSync(keyFile)), dsaEncoding: 'ieee-p1363'
  }).toString('base64url');
  const response = await fetch('https://api.appstoreconnect.apple.com/v1/' + route, {
    headers: { Authorization: 'Bearer ' + value + '.' + signature },
    redirect: 'error', signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw Error('Apple lookup returned HTTP ' + response.status);
  return response.json();
}

const record = await query('apps/' + app);
if (record.data.id !== app || record.data.attributes.bundleId !== bundle) throw Error('Wrong app.');
async function lookup() {
  const result = await query('builds?filter[app]=' + app + '&filter[version]=' + build +
    '&include=preReleaseVersion&limit=200');
  if (result.links?.next) throw Error('Too many builds for an unambiguous check.');
  return result.data.find(row => row.attributes.version === build && result.included?.some(v =>
    v.type === 'preReleaseVersions' && v.id === row.relationships.preReleaseVersion.data.id &&
    v.attributes.platform === kind && v.attributes.version === version));
}
if (await lookup()) throw Error('This build already exists on Apple. Verify it before proceeding.');
if (createHash('sha256').update(readFileSync(file)).digest('hex') !== digest) throw Error('Export digest mismatch.');
const receipt = file + '.apple.jsonl';
const fd = openSync(receipt, 'wx', 0o600);
function save(status, id) {
  const line = JSON.stringify({ platform, version, build, app, digest, status, id, time: new Date() });
  writeFileSync(fd, line + '\n');
  fsyncSync(fd);
  console.log(line);
}
save('starting');
const result = spawnSync('xcrun', ['altool', '--upload-package', file, '--platform', platform,
  '--apple-id', app, '--bundle-id', bundle, '--bundle-version', build,
  '--bundle-short-version-string', version, '--apiKey', key, '--apiIssuer', issuer], {
    stdio: 'inherit', env: { ...process.env, API_PRIVATE_KEYS_DIR: dirname(keyFile) }
  });
if (result.status !== 0) {
  save('check-before-retry');
  throw Error('Verify delivery in App Store Connect before another attempt.');
}
save('delivered');
for (let i = 0; i < 60; i++) {
  const remote = await lookup();
  if (remote && remote.attributes.processingState !== 'PROCESSING') {
    save(remote.attributes.processingState, remote.id);
    if (remote.attributes.processingState !== 'VALID') throw Error('Apple did not accept the build.');
    closeSync(fd);
    process.exit(0);
  }
  await new Promise(done => setTimeout(done, 15000));
}
save('processing');
throw Error('Delivery recorded. Check Apple processing before any further action.');
