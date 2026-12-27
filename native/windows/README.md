# World for Windows

The x64 desktop app uses the Microsoft Edge WebView2 Runtime to open https://world.aglit.ai/. An internet connection is required. Guest saves stay in the app profile. Choose Sign in again in your browser for account saves.

## Microsoft Store

Use the World Windows package stage on Windows with .NET Framework 4.8, Windows PowerShell 5.1 and the Windows SDK. For a local build from the repository root, run `powershell.exe -NoProfile -File native/windows/build.ps1` where script execution is permitted. The build checks the WebView2 SDK digest and runs MakeAppx validation. Outputs go to a unique directory under `%LOCALAPPDATA%\Aglit Labs\World\Builds`.

For an update, advance the first three version fields in desktop/windows/AppxManifest.xml as needed. Keep the fourth field zero and match the assembly version in World.cs. Launch Package\World.exe to check the game. Upload World.msix to the Aglit World game in Partner Center (9N8GXSJ4ZL6X), targeting Windows Desktop only. The package is intended for Store signing. Keep certification and publication separate from the package build.
