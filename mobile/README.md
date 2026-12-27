# World on phones

The iOS and Android apps open [World](https://world.aglit.ai/) in one full-screen WebView in portrait or landscape. The site owns rendering, touch controls, gameplay, audio, guest saves and multiplayer. Updates to the hosted client reach both apps. Each app has its own persistent browser storage.

A failed first navigation shows Try again. A dropped multiplayer connection stays in the game. If the operating system ends the web renderer, the shell retries once before asking the player to retry manually. A fresh installation needs a network connection.

The shell requests no notification, location or microphone permission. It has no native account store, injected game objects or custom login scheme. See [account behavior](SIGN-IN.md) for the separate browser session.

See [World links](LINKS.md) for destinations, camera angles, party invites and platform verification.

## Build

- [iOS and iPadOS](IOS-FIRST-RUN.md) use Xcode and XcodeGen for development. The release project in `apple/` builds with Xcode alone.
- Android uses JDK 17, Gradle 8.14.3 and SDK 36. Run `bash tools/ship/android.sh unsigned OUTPUT_DIR` from the repository root with a fresh directory outside the checkout.
- Development builds may use an ignored iOS `Config/Local.xcconfig` or Android `game.properties` to select a different HTTPS origin. Keep credentials out of these URLs.

Both apps use `ai.aglit.aglitica`. The [native release pipelines](../native/README.md) sign builds for the hosted game and upload them separately from web publication.
