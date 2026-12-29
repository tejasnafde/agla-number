# Runs on dock. A browser build of the app, only to look at screens without a phone. Never shipped.
# Ads are left out and storage is the browser's own.
$ErrorActionPreference = 'Continue'
[System.Diagnostics.Process]::GetCurrentProcess().PriorityClass = 'BelowNormal'
$env:Path = 'C:\Users\tejas\tools\node-v24.22.1-win-x64;' + $env:Path
$env:npm_config_cache = 'D:\a\.npm'; $env:TEMP = 'D:\a\tmp'; $env:TMP = 'D:\a\tmp'; $env:CI = '1'
$root = 'D:\a\tb\web'
if (-not (Test-Path "$root\.git")) { cmd /c "git -c core.autocrlf=false clone -q D:\a\tb.bundle $root 2>&1" }
Set-Location $root
cmd /c "git fetch -q D:\a\tb.bundle HEAD 2>&1"; cmd /c "git checkout -q -f --detach FETCH_HEAD 2>&1"
cmd /c "npm install --no-audit --no-fund --no-save react-dom@19.3.0 react-native-web@^0.21.4 @expo/metro-runtime@~58.0.19 2>&1" | Select-Object -Last 3
[IO.File]::WriteAllText("$root\stub-ads.js", "module.exports = {};")
[IO.File]::WriteAllText("$root\stub-kv.js", "module.exports = { __esModule: true, default: { getItemSync: (k) => localStorage.getItem(k), setItemSync: (k, v) => localStorage.setItem(k, v) } };")
[IO.File]::WriteAllText("$root\metro.config.js", @'
const { getDefaultConfig } = require("expo/metro-config");
const c = getDefaultConfig(__dirname), stub = { "react-native-google-mobile-ads": "stub-ads.js", "expo-sqlite/kv-store": "stub-kv.js" };
c.resolver.resolveRequest = (ctx, name, platform) => stub[name] ? { type: "sourceFile", filePath: require("path").join(__dirname, stub[name]) } : ctx.resolveRequest(ctx, name, platform);
module.exports = c;
'@)
Remove-Item -Recurse -Force "$root\dist" -EA 0
cmd /c "npx expo export -p web 2>&1" | Select-Object -Last 15
if (Test-Path "$root\dist\index.html") { tar -cf D:\a\tb\web.tar -C "$root\dist" .; 'web ok' } else { 'web failed' }
