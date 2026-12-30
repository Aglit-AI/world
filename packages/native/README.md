# World native releases

This folder coordinates app builds and distribution. Find platform code in [mobile](../mobile/) and [desktop](../desktop/), and the shared Xcode project in [apple](../apple/). The [Windows packaging guide](windows/) covers the Microsoft Store build.

World iOS, World macOS and World Android each have a device pipeline. They share the hosted game at https://world.aglit.ai/ and the application identifier `ai.aglit.aglitica`. The Mac app runs on Apple silicon and Intel Macs.

1. Set the marketing version and each platform's next build number in [version.json](version.json). A platform-specific marketing version such as `iosVersion` overrides `version` when the stores are on different release schedules. Check the store first. Increase the number for each new upload. A change to this file queues checks for all three platforms.
2. Review the source revision and the result of **Verify release inputs**. This stage checks the local tools and operator configuration. On Android it also reads the current internal track.
3. Approve signing on the selected platform. The runner builds in a new private directory, verifies the signature and records the artifact digest, version and source revision. Android produces a Play bundle and a separate APK.
4. Approve the matching upload on that runner. The uploader checks the digest again. Apple receives an IPA or a universal Mac installer for TestFlight. Google Play receives the bundle as an internal test draft. The original internal draft for version code 1 or an older single-build draft named by the World pipeline can be updated in place. Resolve other pending drafts in Play Console before attempting a new one.

Review delivery receipts and the store's processing state before retrying an interrupted upload. Keep the previous receipt. After a definitive rejection, correct the cause and sign from a new revision. Tester assignment, store review, rollout and web publication are separate actions.

## Runner setup

The runner reads its owner-only `~/.config/aglit/world-release.json` with one entry per supported platform. Each entry has a `lease` helper path and an `environment` map of tool paths, signer references and store identifiers. Apple entries also supply `appleHelper` and `appleCredential` for the managed credential lookup, plus `profileFile` for iOS. See [Apple packaging](../web/tools/ship/apple.sh) and [Android packaging](../web/tools/ship/android.sh) for the environment keys. Keep private keys and passwords in the managed credential store.

Signed artifacts and receipts stay under `~/.aglit-ai/builds/world/releases/<platform>/<revision>/` on the signing device. A fresh attempt directory lets a failed compilation retry without overwriting earlier output.
