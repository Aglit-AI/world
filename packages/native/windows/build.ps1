$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$root = Split-Path (Split-Path $PSScriptRoot)
$src = Join-Path $root 'desktop\windows'
$make = Get-ChildItem "$env:SystemDrive\Program Files (x86)\Windows Kits\10\bin\*\x64\makeappx.exe" | Sort-Object FullName -Descending | Select-Object -First 1
if (!$make) { throw 'Install the Windows 10 or 11 SDK.' }
$csc = "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$base = "$env:LOCALAPPDATA\Aglit Labs\World\Builds"
$out = Join-Path $base ([guid]::NewGuid().ToString())
$pkg = "$out\Package"
New-Item -ItemType Directory "$pkg\Assets" -Force | Out-Null
$version = '1.0.4402.50'
$zip = "$base\webview2-$version.zip"
if (!(Test-Path $zip)) {
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -UseBasicParsing -OutFile "$out\sdk.zip"
    $zip = "$out\sdk.zip"
}
if ((Get-FileHash $zip).Hash -ne 'ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b') { throw 'Unexpected WebView2 SDK digest' }
if ($zip -eq "$out\sdk.zip") { Copy-Item $zip "$base\webview2-$version.zip" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory($zip, "$out\sdk")
Copy-Item "$out\sdk\lib\net462\Microsoft.Web.WebView2.Core.dll","$out\sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll","$out\sdk\runtimes\win-x64\native\WebView2Loader.dll" $pkg
Copy-Item "$src\AppxManifest.xml" $pkg
Add-Type -AssemblyName System.Drawing
$art = [Drawing.Image]::FromFile("$root\mobile\ios\Aglitica\Assets.xcassets\AppIcon.appiconset\icon-1024.png")
try {
    foreach ($pair in @{StoreLogo=50;Tile=150;Icon=44;Executable=256}.GetEnumerator()) {
        $image = [Drawing.Bitmap]::new($art,$pair.Value,$pair.Value)
        try { $image.Save("$pkg\Assets\$($pair.Key).png",[Drawing.Imaging.ImageFormat]::Png) } finally { $image.Dispose() }
    }
} finally { $art.Dispose() }
$png = [IO.File]::ReadAllBytes("$pkg\Assets\Executable.png")
[IO.File]::WriteAllBytes("$out\World.ico", [byte[]](@(0,0,1,0,1,0,0,0,0,0,1,0,32,0) + [BitConverter]::GetBytes([int]$png.Length) + @(22,0,0,0) + $png))
Remove-Item "$pkg\Assets\Executable.png"
& $csc /nologo /target:winexe /platform:x64 /optimize+ "/win32icon:$out\World.ico" "/out:$pkg\World.exe" "/reference:$pkg\Microsoft.Web.WebView2.Core.dll" "/reference:$pkg\Microsoft.Web.WebView2.WinForms.dll" "$src\World.cs"
if ($LASTEXITCODE) { throw 'Windows compilation failed' }
& $make.FullName pack /d $pkg /p "$out\World.msix" /o
if ($LASTEXITCODE) { throw 'MakeAppx validation failed' }
Get-FileHash "$out\World.msix" | Format-List Path,Hash
