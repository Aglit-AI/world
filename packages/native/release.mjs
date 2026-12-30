// The runner retains the signed artifact and receipt. Promotion never rebuilds it.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, lstatSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

process.umask(0o077);
const [platform, step] = process.argv.slice(2);
const root = fileURLToPath(new URL('../', import.meta.url));
const versionFile = JSON.parse(readFileSync(new URL('version.json', import.meta.url)));
const version = versionFile[platform + "Version"] ?? versionFile.version;
const build = String(versionFile[platform]);
const extensions = { ios: 'ipa', macos: 'pkg', android: 'aab' };
const android = platform === 'android';
const commit = process.env.AGLIT_PIPELINE_SOURCE_COMMIT;
const check = (ok, message) => { if (!ok) throw Error(message); };
check(Object.hasOwn(extensions, platform) && ['check','sign','upload'].includes(step), 'Unknown release step');
check(/^\d+\.\d+(\.\d+)?$/.test(version) && /^[1-9]\d*$/.test(build), 'Invalid release version');
check(/^[0-9a-f]{40}$/.test(commit), 'Use the registered World pipeline');
const dir = join(homedir(), '.aglit-ai/builds/world/releases', platform, commit);
const filename = 'World.' + extensions[platform];
const receipt = join(dir, 'signed.json');
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const script = name => resolve(root, 'web/tools/ship', name);
const buildScript = script(android ? 'android.sh' : 'apple.sh');
const uploadScript = script(android ? 'play-internal.mjs' : 'apple-upload.mjs');
const config = join(homedir(), '.config/aglit/world-release.json');
const stat = lstatSync(config);
check(stat.isFile() && stat.uid === process.getuid() && !(stat.mode & 0o077), 'Use a private runner binding');
const operator = JSON.parse(readFileSync(config))[platform];
check(operator && existsSync(operator.lease), 'Missing World build lease helper');
const env = { ...process.env, ...operator.environment, WORLD_VERSION: version, WORLD_BUILD: build };
if (platform === 'ios') env.WORLD_IOS_PROFILE_FILE = operator.profileFile;
if (android) env.PATH = env.JAVA_HOME + '/bin:' + env.PATH;
const run = (cmd, args, cwd=root) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit' });
const identity = { platform, version, build, commit };
if (step === 'check') {
  run('/bin/bash', ['-n', buildScript]);
  run(process.execPath, ['--check', uploadScript]);
  if (android) {
    check(existsSync(env.JAVA_HOME + '/bin/jarsigner') && existsSync(env.ANDROID_HOME + '/build-tools/36.0.0/apksigner'), 'Missing Android signer');
    check(existsSync(env.WORLD_ANDROID_KEYSTORE) && existsSync(env.WORLD_PLAY_ACCOUNT_HELPER), 'Missing Play operator');
    run(process.execPath, [uploadScript, '--inspect']);
  } else {
    check(existsSync(env.DEVELOPER_DIR + '/usr/bin/xcodebuild') && existsSync(operator.appleHelper), 'Missing Xcode or Apple operator');
    check(existsSync(env.WORLD_MAC_PROFILE_FILE || operator.profileFile), 'Install the World provisioning profile');
    check(existsSync(env.WORLD_UNLOCK_HELPER), 'Missing private keychain helper');
    run('/usr/bin/plutil', ['-lint', 'apple/World.xcodeproj/project.pbxproj']);
  }
  console.log('World native release inputs verified', identity);
} else if (step === 'sign') {
  mkdirSync(dir, { recursive: true });
  check(!existsSync(receipt), 'A signed release already exists for this commit');
  const attempt = mkdtempSync(join(dir, 'attempt-'));
  run(process.execPath, [operator.lease, '--label', 'world-' + platform, '--disk-output-root', attempt,
    '--', '/bin/bash', buildScript, ...(android ? [] : [platform]), 'export', attempt], attempt);
  const signed = { ...identity, folder: attempt.slice(dir.length + 1), sha256: hash(join(attempt, filename)) };
  writeFileSync(receipt, JSON.stringify(signed) + '\n', { flag: 'wx' });
  console.log('Signed World release', signed);
} else {
  const signed = JSON.parse(readFileSync(receipt));
  check(/^attempt-[A-Za-z0-9]{6}$/.test(signed.folder), 'Invalid release directory');
  const file = join(dir, signed.folder, filename);
  check(Object.entries(identity).every(([k,v]) => signed[k] === v) && hash(file) === signed.sha256,
    'No matching signed World build on this runner');
  if (!android) {
    const helper = createRequire(import.meta.url)(operator.appleHelper);
    const key = helper.storedAppStoreCredential(operator.appleCredential, {native:true});
    check(key?.keyPath, 'Apple upload identity unavailable');
    Object.assign(env, { ASC_KEY_ID:key.keyId, ASC_ISSUER_ID:key.issuerId, ASC_KEY_PATH:key.keyPath });
  }
  run(process.execPath, [uploadScript, ...(android ? [] : [platform]), file, signed.sha256], dir);
}
