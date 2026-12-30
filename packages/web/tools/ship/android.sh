#!/bin/bash
# Build locally. The upload key stays on the Android signer and is never read by Gradle.
set -euo pipefail
umask 077
die() { printf '%s\n' "$*" >&2; exit 1; }
usage='Usage: bash tools/ship/android.sh unsigned|export OUTPUT_DIR'
[[ $# == 2 && ( $1 == unsigned || $1 == export ) ]] || die "$usage"
mode=$1
version=${WORLD_VERSION:-1.0}
build=${WORLD_BUILD:-1}
[[ $version =~ ^[0-9]+[.][0-9]+([.][0-9]+)?$ ]] || die "Set WORLD_VERSION to a numeric release version."
[[ $build =~ ^[1-9][0-9]*$ && $build -le 2100000000 ]] || die "Invalid WORLD_BUILD."
if [[ $mode == export ]]; then : "${WORLD_BUILD:?Set the release build number}"; fi
mkdir -p "$2"
out=$(cd "$2" && pwd -P)
cd "$(dirname "$0")/../../.."
root=$(pwd -P)
case "$out/" in "$root/"*) die "Use an output directory outside the shared repository." ;; esac
[[ ! -e "$out/World.aab" && ! -e "$out/World.apk" && ! -e "$out/build" ]] || die "Use a fresh output directory."

if [[ -z ${JAVA_HOME:-} && -x /opt/homebrew/opt/openjdk@17/bin/java ]]; then
  export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
fi
export PATH="${JAVA_HOME:?Set JAVA_HOME to JDK 17}/bin:$PATH"
export ANDROID_HOME=${ANDROID_HOME:-"$HOME/Library/Android/sdk"}
tools="$ANDROID_HOME/build-tools/36.0.0"
[[ -x "$tools/apksigner" && -x "$tools/aapt" ]] || die "Install Android build tools 36.0.0."
if [[ -z ${WORLD_GRADLE:-} ]]; then
  candidates=("${GRADLE_USER_HOME:-$HOME/.gradle}"/wrapper/dists/gradle-8.14.3-bin/*/gradle-8.14.3/bin/gradle)
  WORLD_GRADLE=${candidates[0]}
fi
[[ -x $WORLD_GRADLE ]] || die "Set WORLD_GRADLE to Gradle 8.14.3."
"$WORLD_GRADLE" -p mobile/android --no-daemon --no-watch-fs --max-workers=2 \
  --project-cache-dir "$out/project-cache" -PworldOutput="$out/build" \
  -PworldVersion="$version" -PworldBuild="$build" :app:bundleRelease :app:assembleRelease
bundle="$out/build/app/outputs/bundle/release/app-release.aab"
apk="$out/build/app/outputs/apk/release/app-release-unsigned.apk"
[[ -s "$bundle" && -s "$apk" ]] || die 'Missing release outputs.'
package=$("$tools/aapt" dump badging "$apk" | sed -n '1p')
[[ $package == "package: name='ai.aglit.aglitica' versionCode='$build' versionName='$version'"* ]] || die "Unexpected Android package."
if [[ $mode == unsigned ]]; then
  printf 'Unsigned artifacts: %s and %s\n' "$bundle" "$apk"
  exit 0
fi

# Fetch only this game's protected keychain entry, after the build has exited.
keyfile=${WORLD_ANDROID_KEYSTORE:-"$HOME/.aglit-ai/world-android/credentials/world-upload.p12"}
[[ -f $keyfile ]] || die "Missing World Android upload keystore."
secret=$(/usr/bin/security find-generic-password -w -s ai.aglit.aglitica.android.upload -a world-upload)
[[ -n $secret ]] || die "World upload key is unavailable."
WORLD_KEY_PASS="$secret" jarsigner -keystore "$keyfile" -storetype PKCS12 -storepass:env WORLD_KEY_PASS \
  -signedjar "$out/World.aab" "$bundle" world-upload
WORLD_KEY_PASS="$secret" "$tools/apksigner" sign --ks "$keyfile" --ks-key-alias world-upload \
  --ks-pass env:WORLD_KEY_PASS --key-pass env:WORLD_KEY_PASS --out "$out/World.apk" "$apk"
unset secret
jarsigner -J-Duser.language=en -verify "$out/World.aab" | grep 'jar verified'
"$tools/apksigner" verify --print-certs "$out/World.apk"
shasum -a 256 "$out/World.aab" "$out/World.apk"
