# First run of the iPhone shell

The project in `mobile/ios` was read through end to end and is complete enough to build: XcodeGen
description, Info.plist, launch screen, icon, launch art, the web view controller, the offline
screen and the app delegate. No team computer has a simulator ready yet, so it has not been
built or run. This is everything a first run needs, in order.

## On the computer

1. A Mac with the full Xcode (not only the command line tools), selected with
   `sudo xcode-select -s <Xcode.app>/Contents/Developer`, and an iOS Simulator runtime installed.
   iOS 16 or newer; the project targets 16.0.
2. One existing iPhone simulator, already booted by whoever owns that computer. The shell never
   creates, boots or stops one.
3. XcodeGen on the PATH (`xcodegen --version`). Nothing else: no CocoaPods, no packages.

## In the checkout

4. `cp mobile/ios/Config/Local.xcconfig.example mobile/ios/Config/Local.xcconfig` and set the
   Dev address, slashes written as `/$()/`:
   `AGLITICA_GAME_URL = https:/$()/<dev host>:<port>`
   The file is ignored by Git; Production comes later and is only a different value here.
5. `cd mobile/ios && xcodegen generate` (the generated project is not kept in Git).

## Build and run (simulator only, no signing)

6. `xcodebuild -project Aglitica.xcodeproj -scheme Aglitica -sdk iphonesimulator
   -destination 'platform=iOS Simulator,id=<booted simulator id>' -derivedDataPath build build`
   A simulator build needs no team, certificate or profile. Do not add `DEVELOPMENT_TEAM`.
7. `xcrun simctl install booted build/Build/Products/Debug-iphonesimulator/Aglitica.app`
   then `xcrun simctl launch booted ai.aglit.aglitica`.
8. Turn the simulator to landscape: the shell is landscape only (Info.plist and
   `supportedInterfaceOrientations`).

## What to check on that first run

- The launch art shows, then the title screen of the Dev game.
- The thumb controls sit inside the notch and home-bar areas in both landscape directions.
- A parry press gives a haptic (on a real phone; the simulator has none).
- Turning the simulator off-line shows "The game could not be reached" with Try again.
- Safari > Develop > Simulator shows the page inspector (debug builds only).
- Sign-in opens the system sign-in sheet and returns to `ai.aglit.aglitica://auth`. This only
  works after the server has `/auth/app` (see SIGN-IN.md); until then Continue local is the path.

## Not part of a first run

No TestFlight, App Store record, certificate, provisioning profile or signing team. A real
iPhone install needs a signing team and is a later, separate decision.
