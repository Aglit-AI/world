# Dwamptopia on phones

The iOS and Android apps open [World](https://world.aglit.ai/) in one full-screen landscape WebView. The site owns rendering, touch controls, gameplay, audio, guest saves and multiplayer. Updates to the hosted client reach both apps. Each app has its own persistent browser storage.

A failed first navigation shows Try again. A dropped multiplayer connection stays in the game. If the operating system ends the web renderer, the shell retries once before asking the player to retry manually. A fresh installation needs a network connection.

The shell requests no notification, location or microphone permission. It has no native account store, injected game objects or custom login scheme. See [account behavior](SIGN-IN.md) for the separate browser session.

## Build

- [iOS and iPadOS](IOS-FIRST-RUN.md) use Xcode and XcodeGen.
- Android uses JDK 17, Gradle 8.9 and Android SDK 36. Run `gradle :app:assembleRelease` from `mobile/android`. The release is unsigned.
- Both default to the hosted game. For development only, an ignored iOS `Config/Local.xcconfig` or Android `game.properties` may select a different HTTPS origin. Never put credentials in these URLs.

The bundle and application ID is `ai.aglit.aglitica`. Signing and store submission are separate from publishing the web game.
