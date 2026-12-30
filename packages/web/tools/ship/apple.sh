#!/bin/bash
# Build the hosted World app locally. This step never creates credentials, uploads or submits.
set -euo pipefail
umask 077
die() { printf '%s\n' "$*" >&2; exit 1; }
usage='Usage: bash tools/ship/apple.sh ios|macos unsigned|export OUTPUT_DIR'
[[ $# == 3 ]] || die "$usage"
platform=$1
mode=$2
case "$platform" in
  ios)   os=iOS;   suffix=ipa; profile=${WORLD_IOS_PROFILE:-}; info=Info.plist ;;
  macos) os=macOS; suffix=pkg; profile=${WORLD_MACOS_PROFILE:-}; info=Contents/Info.plist ;;
  *) die "$usage" ;;
esac
version=${WORLD_VERSION:-1.0}
build=${WORLD_BUILD:-1}
identity=${WORLD_APPLE_IDENTITY:-Apple Distribution}
[[ $version =~ ^[0-9]+[.][0-9]+([.][0-9]+)?$ ]] || die "Set WORLD_VERSION to a numeric release version."
[[ $build =~ ^[1-9][0-9]*$ ]] || die "Set WORLD_BUILD to a positive integer."
case "$mode" in
  unsigned) signing=(CODE_SIGNING_ALLOWED=NO) ;;
  export)
    : "${WORLD_APPLE_TEAM:?Set the Apple team ID}" "${WORLD_BUILD:?Set the release build number}"
    [[ -n "$profile" ]] || die "Set the installed App Store profile for $os."
    signing=(CODE_SIGN_STYLE=Manual "DEVELOPMENT_TEAM=$WORLD_APPLE_TEAM"
      "CODE_SIGN_IDENTITY=$identity" "PROVISIONING_PROFILE_SPECIFIER=$profile")
    if [[ $platform == macos && -n ${WORLD_MAC_KEYCHAIN:-} || $platform == ios && -n ${WORLD_IOS_KEYCHAIN:-} ]]; then
      signing=(CODE_SIGNING_ALLOWED=NO)
    fi
    ;;
  *) die "$usage" ;;
esac
mkdir -p "$3"
out=$(cd "$3" && pwd -P)
cd "$(dirname "$0")/../../.."
[[ ! -e "$out/World.$suffix" && ! -e "$out/World.xcarchive" ]] || die 'Use a fresh output directory.'
case "$out/" in "$PWD/"*) die "Use an output directory outside the shared repository." ;; esac
archive="$out/World.xcarchive"
xcrun swift -module-cache-path "$out/SwiftModules" web/tools/ship/WorldIcons.swift "$platform" web/assets/world-favicon.svg "$out"
xcodebuild -project apple/World.xcodeproj -scheme "World-$os" -configuration Release \
  -destination "generic/platform=$os" -derivedDataPath "$out/DerivedData" -archivePath "$archive" \
  "WORLD_RESOURCES=$out" "MARKETING_VERSION=$version" "CURRENT_PROJECT_VERSION=$build" \
  ONLY_ACTIVE_ARCH=NO "${signing[@]}" archive
app="$archive/Products/Applications/World.app"
readKey() { plutil -extract "$1" raw -o - "$app/$info"; }
[[ $(readKey CFBundleIdentifier) == ai.aglit.aglitica && $(readKey CFBundleVersion) == "$build" &&
   $(readKey CFBundleShortVersionString) == "$version" ]] || die "Unexpected archive identity."
if [[ $platform == ios ]]; then
  [[ $(readKey AgliticaGameURL) == https://world.aglit.ai/ ]] || die "Unexpected game URL."
else
  for arch in arm64 x86_64; do lipo "$app/Contents/MacOS/World" -verify_arch "$arch"; done
fi
if [[ $mode == unsigned ]]; then
  printf 'Unsigned archive: %s\n' "$archive"
  exit 0
fi

# Unlock only after compilation. Never alter key access or system search lists.
if [[ -n ${WORLD_UNLOCK_HELPER:-} ]]; then node "$WORLD_UNLOCK_HELPER"; fi
if [[ $platform == ios && -n ${WORLD_IOS_KEYCHAIN:-} ]]; then
  : "${WORLD_IOS_PROFILE_FILE:?Set the issued iOS profile path}"
  profilePlist="$out/profile.plist"
  security cms -D -i "$WORLD_IOS_PROFILE_FILE" -o "$profilePlist"
  appID="$WORLD_APPLE_TEAM.ai.aglit.aglitica"
  [[ $(plutil -extract Name raw -o - "$profilePlist") == "$profile" &&
     $(plutil -extract Entitlements.application-identifier raw -o - "$profilePlist") == "$appID" &&
     $(plutil -extract Entitlements.beta-reports-active raw -o - "$profilePlist") == true &&
     $(plutil -extract Entitlements.get-task-allow raw -o - "$profilePlist") == false ]] ||
    die "Wrong iOS App Store profile."
  cp "$WORLD_IOS_PROFILE_FILE" "$app/embedded.mobileprovision"
  entitlements="$out/World.plist"
  /usr/libexec/PlistBuddy -c 'Print :Entitlements:com.apple.developer.associated-domains' "$profilePlist" >/dev/null 2>&1 ||
    die "Enable Associated Domains for World and refresh the iOS App Store profile."
  cp mobile/ios/Aglitica/World.entitlements "$entitlements"
  plutil -insert application-identifier -string "$appID" "$entitlements"
  plutil -insert beta-reports-active -bool YES "$entitlements"
  plutil -insert get-task-allow -bool NO "$entitlements"
  /usr/libexec/PlistBuddy -c "Add :com.apple.developer.team-identifier string $WORLD_APPLE_TEAM" "$entitlements"
  codesign --force --keychain "$WORLD_IOS_KEYCHAIN" --sign "$identity" --entitlements "$entitlements" \
    --generate-entitlement-der "$app"
  codesign --verify --strict --deep "$app"
  mkdir "$out/Payload"
  ditto "$app" "$out/Payload/World.app"
  codesign --verify --strict --deep "$out/Payload/World.app"
  ditto -c -k --keepParent "$out/Payload" "$out/World.ipa"
  shasum -a 256 "$out/World.ipa"
  exit 0
fi

# An isolated Mac keychain need not be added to the user's search list.
if [[ $platform == macos && -n ${WORLD_MAC_KEYCHAIN:-} ]]; then
  : "${WORLD_MAC_PROFILE_FILE:?Set the issued profile path}" "${WORLD_INSTALLER_IDENTITY:?Set the installer certificate}"
  profilePlist="$out/profile.plist"
  security cms -D -i "$WORLD_MAC_PROFILE_FILE" -o "$profilePlist"
  appID="$WORLD_APPLE_TEAM.ai.aglit.aglitica"
  [[ $(plutil -extract Name raw -o - "$profilePlist") == "$profile" &&
     $(/usr/libexec/PlistBuddy -c 'Print :Entitlements:com.apple.application-identifier' "$profilePlist") == "$appID" ]] ||
    die "Wrong Mac App Store profile."
  cp "$WORLD_MAC_PROFILE_FILE" "$app/Contents/embedded.provisionprofile"
  entitlements="$out/World.plist"
  cp desktop/macos/World.entitlements "$entitlements"
  /usr/libexec/PlistBuddy -c "Add :com.apple.application-identifier string $appID" "$entitlements"
  /usr/libexec/PlistBuddy -c "Add :com.apple.developer.team-identifier string $WORLD_APPLE_TEAM" "$entitlements"
  codesign --force --keychain "$WORLD_MAC_KEYCHAIN" --sign "$identity" --options runtime \
    --entitlements "$entitlements" --generate-entitlement-der "$app"
  # The private build mask also affects CodeResources and the embedded profile.
  # Standard accounts must be able to verify the installed app (Apple 90255).
  chmod -R a+rX "$app"
  codesign --verify --deep --strict "$app"
  productbuild --keychain "$WORLD_MAC_KEYCHAIN" --sign "$WORLD_INSTALLER_IDENTITY" \
    --component "$app" /Applications "$out/World.pkg"
  pkgutil --check-signature "$out/World.pkg"
  shasum -a 256 "$out/World.pkg"
  exit 0
fi

codesign --verify --strict --deep "$app"
options="$out/ExportOptions.plist"
plutil -create xml1 "$options"
plutil -insert method -string app-store-connect "$options"
plutil -insert destination -string export "$options"
plutil -insert manageAppVersionAndBuildNumber -bool NO "$options"
plutil -insert signingStyle -string manual "$options"
plutil -insert teamID -string "$WORLD_APPLE_TEAM" "$options"
plutil -insert signingCertificate -string "$identity" "$options"
plutil -insert provisioningProfiles -dictionary "$options"
plutil -insert 'provisioningProfiles.ai\.aglit\.aglitica' -string "$profile" "$options"
if [[ $platform == macos ]]; then
  plutil -insert installerSigningCertificate -string "${WORLD_INSTALLER_IDENTITY:-Mac Installer Distribution}" "$options"
fi
xcodebuild -exportArchive -archivePath "$archive" -exportOptionsPlist "$options" -exportPath "$out/export"
artifacts=("$out/export/"*."$suffix")
[[ ${#artifacts[@]} == 1 && -s "${artifacts[0]}" ]] || die "Expected one .$suffix export."
if [[ $platform == macos ]]; then pkgutil --check-signature "${artifacts[0]}"; fi
mv "${artifacts[0]}" "$out/World.$suffix"
shasum -a 256 "$out/World.$suffix"
