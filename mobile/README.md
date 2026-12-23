# Dwamptopia phone apps

Two thin shells around the hosted game. Each one is a single native web view that opens the
game's address and adds only what a browser tab cannot do on a phone. All game logic, saving
and drawing stays in the web game; the shells hold no game code.

App id (proposal, nothing registered): `ai.aglit.aglitica` on both platforms.

## What the shells do

| | iOS (`ios/`) | Android (`android/`) |
|---|---|---|
| Web view | WKWebView, default data store | Android WebView |
| Screen | Full screen, landscape only, no status bar | Full screen (immersive), sensor landscape |
| Screen awake | Only while the game is in play, a menu, a talk or the fall screen | Same, through `FLAG_KEEP_SCREEN_ON` |
| Sound | Audio session `ambient`: the mute switch silences the game | Media volume |
| Vibration | Medium impact tap on hits | `Vibrator`, 1 to 80 ms per pulse |
| Back | (no back button) | Closes the open menu or talk first; on the plain game it leaves the app without closing it |
| Background | Game is told `pause` and saves; told `resume` on return | Same |
| Lost connection | Dark panel: "The game could not be reached. Check that the phone is online, then try again." and a Try again button | Same |
| Saves | Kept in the web view's own storage, which survives closing the app and updates | Same |
| Links | Only the game's own address opens inside; every other link opens in the browser | Same |
| Sign-in | System sign-in browser, see `SIGN-IN.md` | Custom Tab, see `SIGN-IN.md` |

Kept out: file access, content access, camera, microphone, location, storage permissions.
Android asks only for `INTERNET` and `VIBRATE`. Web inspection and WebView debugging are on
in debug builds only. Release builds are minified and unsigned.

## How the game talks to the shell

`src/touch.js` in the game is the only web side. It works the same in a plain browser, where
these calls simply do nothing.

- iOS: `window.webkit.messageHandlers.aglitica.postMessage({type: 'haptic', ms})` and
  `{type: 'awake', on}`. The shell accepts these from the main frame of the game's own origin only.
- Android: `window.AgliticaAndroid.vibrate(ms)` and `window.AgliticaAndroid.awake(on)`.
- Back: the shell calls `window.__agliticaBack()`; it returns `true` when it closed something.
- Background: the shell calls `window.__agliticaLife('pause' | 'resume')`.

## The game address

The address is set at build time and never committed.

- iOS: copy `ios/Config/Local.xcconfig.example` to `ios/Config/Local.xcconfig` and set
  `AGLITICA_GAME_URL`. Write `https:/$()/host` (the `$()` stops xcconfig reading `//` as a comment).
- Android: copy `android/game.properties.example` to `android/game.properties` and set `gameUrl`.

Both files are in `mobile/.gitignore`. Without an address the app shows the connection panel.

## Building (local only, nothing is uploaded)

iOS needs full Xcode and XcodeGen:

```
cd mobile/ios
xcodegen generate
xcodebuild -project Aglitica.xcodeproj -scheme Aglitica -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,name=<an already running simulator>' build
```

Android needs JDK 17, the Android SDK (platform 36) and Gradle 8.9 or newer:

```
cd mobile/android
gradle :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

No signing, certificates, profiles or store records are set up here on purpose.

## Art

The icon and launch picture are frames captured from the running game, not generated pictures:
the hero's face at night in the village for the icon, and the night village street for the
launch screen. iOS uses `AppIcon` (one 1024 image) and `LaunchMark`; Android uses an adaptive
icon (ink background, hero foreground) and `launch_art` for the launch screen.
