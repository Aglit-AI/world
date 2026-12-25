# Run Dwamptopia on iPhone or iPad

Use Xcode with an iOS device SDK and XcodeGen. The minimum OS is iOS 16.

From `mobile/ios`, generate the local project and build the unsigned app.

```sh
xcodegen generate
xcodebuild -project Aglitica.xcodeproj -scheme Aglitica -configuration Release   -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
```

The supplied settings open https://world.aglit.ai/ without any local configuration. Keep optional overrides and signing data out of Git.

For a physical device build, use the authorized signing team for this app in Xcode. Run it on an attached phone. The first interactive page should be the hosted Play screen, with no permission requests. Play, move, jump and reopen the game after switching apps. Verify the local save persists, legal links open outside the game and a lost multiplayer connection leaves movement available. On a failed first load, restore connectivity and tap Try again.
