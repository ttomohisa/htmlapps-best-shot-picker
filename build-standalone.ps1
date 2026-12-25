param(
  [switch]$ForceDownload,
  [switch]$SkipSelfExtract,
  [string]$OutputPath = ""
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
Set-StrictMode -Version Latest
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$TemplatePath = Join-Path $Root "src\index.template.html"
$AppConfigPath = Join-Path $Root "app.config.json"
$AppIconPath = Join-Path $Root "assets\favicon.svg"
$DependenciesPath = Join-Path $Root "dependencies.json"
$DependencyLockPath = Join-Path $Root "dependencies.lock.json"
$EmbeddingManifestPath = Join-Path $Root "assets/embedding/manifest.json"
$FaceManifestPath = Join-Path $Root "assets/face-detection/manifest.json"
$VerifyPath = Join-Path $Root "scripts\verify-standalone.ps1"
$SelfExtractBuilderPath = Join-Path $Root "scripts\build-self-extract.ps1"
$CacheRoot = Join-Path $Root ".cache"
$DistRoot = Join-Path $Root "dist"

$OutputPathWasSpecified = -not [string]::IsNullOrWhiteSpace($OutputPath)
if ($OutputPathWasSpecified -and -not [System.IO.Path]::IsPathRooted($OutputPath)) {
  $OutputPath = Join-Path $Root $OutputPath
}

New-Item -ItemType Directory -Force -Path $CacheRoot, $DistRoot | Out-Null

function Write-Step([string]$Message) {
  Write-Host "[Single HTML] $Message" -ForegroundColor Cyan
}

function Get-Json([string]$Path) {
  if (-not (Test-Path $Path)) { throw "Required file not found: $Path" }
  return Get-Content -Raw -Encoding UTF8 $Path | ConvertFrom-Json
}

function Get-Sha256FileHex([string]$Path) {
  if (-not (Test-Path $Path)) { throw "File not found for SHA-256: $Path" }
  $stream = [System.IO.File]::OpenRead($Path)
  $algorithm = [System.Security.Cryptography.SHA256]::Create()
  try {
    $hashBytes = $algorithm.ComputeHash($stream)
    return (($hashBytes | ForEach-Object { $_.ToString("x2") }) -join "")
  } finally {
    $algorithm.Dispose()
    $stream.Dispose()
  }
}

function Get-SafeId([string]$Value) {
  if ([string]::IsNullOrWhiteSpace($Value)) { throw "Dependency id cannot be empty." }
  if ($Value -notmatch '^[a-z0-9][a-z0-9._-]*$') { throw "Dependency id '$Value' must use lowercase letters, numbers, dot, underscore, or hyphen." }
  return $Value
}

function Get-NpmPackage([string]$PackageName, [string]$Version, [string]$ExpectedSha256) {
  if ([string]::IsNullOrWhiteSpace($PackageName) -or [string]::IsNullOrWhiteSpace($Version)) {
    throw "Every dependency requires package and version."
  }

  $packageKey = (($PackageName -replace "[^A-Za-z0-9._-]", "-") + "-" + $Version)
  $packageRoot = Join-Path $CacheRoot $packageKey
  $extractRoot = Join-Path $packageRoot "extracted"
  $packageDir = Join-Path $extractRoot "package"
  $archivePath = Join-Path $packageRoot "package.tgz"
  $metadataPath = Join-Path $packageRoot "metadata.json"

  if ($ForceDownload -and (Test-Path $packageRoot)) {
    Remove-Item -Recurse -Force $packageRoot
  }

  New-Item -ItemType Directory -Force -Path $packageRoot | Out-Null

  if (-not (Test-Path $archivePath)) {
    $encodedPackage = [Uri]::EscapeDataString($PackageName)
    $metadataUrl = "https://registry.npmjs.org/$encodedPackage/$Version"
    Write-Step "Resolving $PackageName@$Version"
    $metadata = Invoke-RestMethod -Uri $metadataUrl -UseBasicParsing -Headers @{ "User-Agent" = "single-html-app-template/1.0" }
    if (-not $metadata.dist.tarball) { throw "npm metadata did not contain a tarball URL for $PackageName@$Version" }
    $metadata | ConvertTo-Json -Depth 20 | Set-Content -Encoding UTF8 $metadataPath
    $partialPath = "$archivePath.part"
    Remove-Item -Force -ErrorAction SilentlyContinue $partialPath
    Write-Step "Downloading $PackageName@$Version"
    Invoke-WebRequest -Uri ([string]$metadata.dist.tarball) -OutFile $partialPath -UseBasicParsing -Headers @{ "User-Agent" = "single-html-app-template/1.0" }
    Move-Item -Force $partialPath $archivePath
  } else {
    Write-Step "Using cached archive for $PackageName@$Version"
  }

  $archiveSha256 = Get-Sha256FileHex $archivePath
  if ($archiveSha256 -ne $ExpectedSha256) {
    throw "Locked tarball SHA-256 mismatch for ${PackageName}@${Version}. Refusing to extract or build."
  }

  if (-not (Test-Path $packageDir)) {
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $extractRoot
    New-Item -ItemType Directory -Force -Path $extractRoot | Out-Null
    Write-Step "Extracting $PackageName@$Version"
    & tar.exe -xzf $archivePath -C $extractRoot
    if ($LASTEXITCODE -ne 0) { throw "tar.exe failed while extracting $archivePath" }
  }

  $packageJsonPath = Join-Path $packageDir "package.json"
  if (-not (Test-Path $packageJsonPath)) { throw "package.json was not found in $packageDir" }
  $actualVersion = [string]((Get-Content -Raw -Encoding UTF8 $packageJsonPath | ConvertFrom-Json).version)
  if ($actualVersion -ne $Version) { throw "Expected $PackageName@$Version but the archive contains $actualVersion" }

  return [ordered]@{
    Root = $packageDir
    Archive = $archivePath
    ArchiveSha256 = $archiveSha256
  }
}

function Get-MimeType([string]$Path) {
  switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
    ".js" { return "text/javascript" }
    ".mjs" { return "text/javascript" }
    ".css" { return "text/css" }
    ".json" { return "application/json" }
    ".wasm" { return "application/wasm" }
    ".svg" { return "image/svg+xml" }
    ".png" { return "image/png" }
    ".jpg" { return "image/jpeg" }
    ".jpeg" { return "image/jpeg" }
    ".webp" { return "image/webp" }
    ".woff" { return "font/woff" }
    ".woff2" { return "font/woff2" }
    ".txt" { return "text/plain" }
    default { return "application/octet-stream" }
  }
}

function Get-AssetBytes([string]$Path, [bool]$StripSourceMapComment) {
  if (-not (Test-Path $Path)) { throw "Dependency asset not found: $Path" }
  if ($StripSourceMapComment -and [System.IO.Path]::GetExtension($Path) -in @(".js", ".mjs", ".css")) {
    $text = [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)
    $text = [regex]::Replace($text, "(?m)^\s*//# sourceMappingURL=.*$", "")
    $text = [regex]::Replace($text, "(?m)^\s*/\*# sourceMappingURL=.*?\*/\s*$", "")
    return [System.Text.Encoding]::UTF8.GetBytes($text)
  }
  return [System.IO.File]::ReadAllBytes($Path)
}


function Compress-GzipBytes([byte[]]$Bytes) {
  $output = New-Object System.IO.MemoryStream
  $gzip = New-Object System.IO.Compression.GZipStream -ArgumentList @(
    $output,
    [System.IO.Compression.CompressionMode]::Compress,
    $true
  )
  try {
    $gzip.Write($Bytes, 0, $Bytes.Length)
  } finally {
    $gzip.Dispose()
  }
  try {
    return ,$output.ToArray()
  } finally {
    $output.Dispose()
  }
}

function Get-OptionalNumber([object]$Object, [string]$Name, [double]$Fallback = 0) {
  if ($null -ne $Object -and $Object.PSObject.Properties.Name -contains $Name) {
    return [double]$Object.$Name
  }
  return $Fallback
}

function ConvertTo-SafeJson([object]$Value, [int]$Depth = 30) {
  return ($Value | ConvertTo-Json -Compress -Depth $Depth).Replace("<", "\u003c").Replace(">", "\u003e").Replace("&", "\u0026")
}

function Get-RelativeAssetPath([string]$PackageRoot, [string]$ConfiguredPath) {
  if ([string]::IsNullOrWhiteSpace($ConfiguredPath)) { throw "Dependency asset path cannot be empty." }
  $rootFull = [System.IO.Path]::GetFullPath($PackageRoot).TrimEnd([char[]]@([char]92, [char]47))
  $assetFull = [System.IO.Path]::GetFullPath((Join-Path $PackageRoot $ConfiguredPath))
  if (-not $assetFull.StartsWith($rootFull + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Dependency asset path escapes the package root: $ConfiguredPath"
  }
  return $assetFull
}

if (-not (Get-Command tar.exe -ErrorAction SilentlyContinue)) {
  throw "tar.exe was not found. Use a current Windows 10/11 environment, or install bsdtar and expose it as tar.exe."
}

if (-not (Test-Path -LiteralPath $AppIconPath -PathType Leaf)) {
  throw "Canonical app icon was not found: $AppIconPath"
}
$appIconBytes = [System.IO.File]::ReadAllBytes($AppIconPath)
$appIconDataUri = "data:image/svg+xml;base64," + [Convert]::ToBase64String($appIconBytes)

$appConfig = Get-Json $AppConfigPath
$dependencyConfig = Get-Json $DependenciesPath
$dependencyLock = Get-Json $DependencyLockPath
$embeddingManifest = Get-Json $EmbeddingManifestPath
if ([int]$embeddingManifest.schemaVersion -ne 1 -or [string]$embeddingManifest.id -ne "mobilenet-v1") {
  throw "Unsupported embedding asset manifest."
}
$faceManifest = Get-Json $FaceManifestPath
if ([int]$faceManifest.schemaVersion -ne 1 -or [string]$faceManifest.id -ne "face-detection" -or [string]$faceManifest.modelType -ne "short") {
  throw "Unsupported face asset manifest."
}
foreach ($field in @("id", "key", "package", "version", "bytes", "sha256")) {
  if ([string]$faceManifest.runtime.$field -ne [string]$embeddingManifest.runtime.$field) {
    throw "Face runtime must reuse the exact reviewed embedding runtime."
  }
}
$runtimePin = $embeddingManifest.runtime
$runtimePinVerified = $false
$rootHtmlOutputPath = ""
$rootHtmlOutputName = ""
if (-not $OutputPathWasSpecified) {
  $configuredOutput = [string]$appConfig.build.output
  if ([string]::IsNullOrWhiteSpace($configuredOutput)) { $configuredOutput = "dist/index.html" }
  $OutputPath = if ([System.IO.Path]::IsPathRooted($configuredOutput)) { $configuredOutput } else { Join-Path $Root $configuredOutput }

  $repositoryName = [string]$appConfig.repository.name
  if ([string]::IsNullOrWhiteSpace($repositoryName)) {
    throw "app.config.json: repository.name is required to generate the repository-root HTML copy."
  }

  $rootHtmlBaseName = $repositoryName
  if ($rootHtmlBaseName.StartsWith("htmlapps-", [System.StringComparison]::OrdinalIgnoreCase)) {
    $rootHtmlBaseName = $rootHtmlBaseName.Substring("htmlapps-".Length)
  }

  if ([string]::IsNullOrWhiteSpace($rootHtmlBaseName) -or $rootHtmlBaseName -in @(".", "..")) {
    throw "app.config.json: repository.name does not produce a valid repository-root HTML filename."
  }
  if ($rootHtmlBaseName.IndexOfAny([System.IO.Path]::GetInvalidFileNameChars()) -ge 0) {
    throw "app.config.json: repository.name contains characters that cannot be used in the repository-root HTML filename."
  }

  $rootHtmlOutputName = $rootHtmlBaseName + ".html"
  $rootHtmlOutputPath = Join-Path $Root $rootHtmlOutputName
}
if (-not $dependencyConfig.dependencies) { $dependencies = @() } else { $dependencies = @($dependencyConfig.dependencies) }
if (-not ($dependencyLock.PSObject.Properties.Name -contains "schemaVersion") -or [int]$dependencyLock.schemaVersion -ne 1) {
  throw "dependencies.lock.json must use schemaVersion 1."
}
if (-not $dependencyLock.dependencies) { $lockedDependencies = @() } else { $lockedDependencies = @($dependencyLock.dependencies) }
$lockById = @{}
foreach ($lockedDependency in $lockedDependencies) {
  $lockedId = Get-SafeId ([string]$lockedDependency.id)
  if ($lockById.ContainsKey($lockedId)) { throw "Duplicate dependency lock id: $lockedId" }
  $lockById[$lockedId] = $lockedDependency
}
if ($lockedDependencies.Count -ne $dependencies.Count) {
  throw "dependencies.lock.json does not match dependencies.json. Run .\scripts\sync-dependency-lock.ps1 after changing dependencies."
}

$ids = @{}
$assetBundle = [ordered]@{ schemaVersion = 2; dependencies = [ordered]@{} }
$manifestDependencies = @()

foreach ($dependency in $dependencies) {
  $id = Get-SafeId ([string]$dependency.id)
  if ($ids.ContainsKey($id)) { throw "Duplicate dependency id: $id" }
  $ids[$id] = $true

  if (-not $lockById.ContainsKey($id)) {
    throw "dependencies.lock.json has no entry for '$id'. Run .\scripts\sync-dependency-lock.ps1 -Id $id."
  }
  $lockedDependency = $lockById[$id]
  if ([string]$lockedDependency.package -ne [string]$dependency.package -or [string]$lockedDependency.version -ne [string]$dependency.version) {
    throw "Dependency lock mismatch for '$id'. Run .\scripts\sync-dependency-lock.ps1 -Id $id."
  }
  if ([string]$lockedDependency.tarballSha256 -notmatch '^[a-f0-9]{64}$') {
    throw "Dependency lock for '$id' has an invalid tarballSha256."
  }

  $package = Get-NpmPackage ([string]$dependency.package) ([string]$dependency.version) ([string]$lockedDependency.tarballSha256)
  if ($package.ArchiveSha256 -ne [string]$lockedDependency.tarballSha256) {
    throw "Locked tarball SHA-256 mismatch for '$id'. Expected $([string]$lockedDependency.tarballSha256), got $($package.ArchiveSha256). Refusing to build."
  }
  $dependencyAssets = [ordered]@{}
  $manifestAssets = @()
  $assetKeys = @{}

  foreach ($asset in @($dependency.assets)) {
    $key = Get-SafeId ([string]$asset.key)
    if ($assetKeys.ContainsKey($key)) { throw "Duplicate asset key '$key' in dependency '$id'." }
    $assetKeys[$key] = $true

    $assetPath = Get-RelativeAssetPath $package.Root ([string]$asset.path)
    $strip = $false
    if ($asset.PSObject.Properties.Name -contains "stripSourceMapComment") { $strip = [bool]$asset.stripSourceMapComment }
    $bytes = Get-AssetBytes $assetPath $strip
    $configuredMime = ""
    if ($asset.PSObject.Properties.Name -contains "mime") { $configuredMime = [string]$asset.mime }
    $mime = if ([string]::IsNullOrWhiteSpace($configuredMime)) { Get-MimeType $assetPath } else { $configuredMime }
    $shaAlgorithm = [Security.Cryptography.SHA256]::Create()
    try {
      $hashBytes = $shaAlgorithm.ComputeHash($bytes)
    } finally {
      $shaAlgorithm.Dispose()
    }
    $sha = ($hashBytes | ForEach-Object { $_.ToString("x2") }) -join ""

    # The approved runtime is pinned independently from its npm tarball so a
    # modified extraction cache cannot silently replace the reviewed bytes.
    if ($id -eq [string]$runtimePin.id -and $key -eq [string]$runtimePin.key) {
      if ([string]$dependency.package -ne [string]$runtimePin.package -or [string]$dependency.version -ne [string]$runtimePin.version) {
        throw "Embedding runtime package/version does not match its reviewed manifest."
      }
      if ($sha -ne [string]$runtimePin.sha256) { throw "Embedding runtime SHA-256 mismatch. Refusing to build." }
      if ($bytes.Length -ne [long]$runtimePin.bytes) { throw "Embedding runtime size mismatch. Refusing to build." }
      $runtimePinVerified = $true
    }

    $compressionSetting = "none"
    if ($asset.PSObject.Properties.Name -contains "compression") { $compressionSetting = ([string]$asset.compression).ToLowerInvariant() }
    if ($compressionSetting -notin @("none", "gzip", "auto")) {
      throw "Unsupported compression '$compressionSetting' for $id/$key. Use none, gzip, or auto."
    }

    $storedBytes = $bytes
    $resolvedCompression = "none"
    if ($compressionSetting -in @("gzip", "auto")) {
      $gzipBytes = Compress-GzipBytes $bytes
      if ($compressionSetting -eq "gzip" -or $gzipBytes.Length -lt $bytes.Length) {
        $storedBytes = $gzipBytes
        $resolvedCompression = "gzip"
      }
    }

    $dependencyAssets[$key] = [ordered]@{
      mime = $mime
      compression = $resolvedCompression
      originalBytes = $bytes.Length
      storedBytes = $storedBytes.Length
      base64 = [Convert]::ToBase64String($storedBytes)
    }
    $manifestAssets += [ordered]@{
      key = $key
      path = [string]$asset.path
      mime = $mime
      compression = $resolvedCompression
      bytes = $bytes.Length
      storedBytes = $storedBytes.Length
      sha256 = $sha
    }
  }

  $assetBundle.dependencies[$id] = [ordered]@{
    package = [string]$dependency.package
    version = [string]$dependency.version
    assets = $dependencyAssets
  }
  $license = ""
  $homepage = ""
  if ($dependency.PSObject.Properties.Name -contains "license") { $license = [string]$dependency.license }
  if ($dependency.PSObject.Properties.Name -contains "homepage") { $homepage = [string]$dependency.homepage }
  $manifestDependencies += [ordered]@{
    id = $id
    package = [string]$dependency.package
    version = [string]$dependency.version
    license = $license
    homepage = $homepage
    tarballSha256 = $package.ArchiveSha256
    locked = $true
    assets = $manifestAssets
  }
}

# Non-npm model files are checked in and explicitly hash-pinned. No model
# downloader is part of either the build or the browser runtime.
if (-not $runtimePinVerified) { throw "The approved embedding runtime asset is missing." }
$modelAssets = [ordered]@{}
$modelManifestAssets = @()
$modelKeys = @{}
$localAssetRoot = Split-Path -Parent $EmbeddingManifestPath
foreach ($asset in @($embeddingManifest.assets)) {
  $key = Get-SafeId ([string]$asset.key)
  if ($modelKeys.ContainsKey($key)) { throw "Duplicate model asset key: $key" }
  $modelKeys[$key] = $true
  if ([string]$asset.sha256 -notmatch '^[a-f0-9]{64}$') { throw "Invalid model asset SHA-256: $key" }
  if ([long]$asset.bytes -le 0) { throw "Invalid model asset size: $key" }
  if ([string]$asset.compression -ne "gzip") { throw "Model asset compression must be gzip: $key" }
  $assetPath = Get-RelativeAssetPath $localAssetRoot ([string]$asset.path)
  $bytes = Get-AssetBytes $assetPath $false
  $sha = Get-Sha256FileHex $assetPath
  if ($sha -ne [string]$asset.sha256) { throw "Model asset SHA-256 mismatch: $key. Refusing to build." }
  if ($bytes.Length -ne [long]$asset.bytes) { throw "Model asset size mismatch: $key. Refusing to build." }
  $storedBytes = Compress-GzipBytes $bytes
  $modelAssets[$key] = [ordered]@{
    mime = [string]$asset.mime; compression = "gzip"; originalBytes = $bytes.Length
    storedBytes = $storedBytes.Length; base64 = [Convert]::ToBase64String($storedBytes)
  }
  $modelManifestAssets += [ordered]@{
    key = $key; path = "assets/embedding/" + [string]$asset.path; mime = [string]$asset.mime
    compression = "gzip"; bytes = $bytes.Length; storedBytes = $storedBytes.Length; sha256 = $sha
  }
}
if ($modelKeys.Count -ne 4) { throw "The model requires exactly four reviewed local assets." }
foreach ($requiredKey in @("model", "weights", "license", "notices")) {
  if (-not $modelKeys.ContainsKey($requiredKey)) { throw "Required model asset is missing: $requiredKey" }
}
$modelId = [string]$embeddingManifest.id
if ($ids.ContainsKey($modelId)) { throw "Reserved model dependency id: $modelId" }
$assetBundle.dependencies[$modelId] = [ordered]@{
  package = [string]$embeddingManifest.name; version = [string]$embeddingManifest.version; assets = $modelAssets
}
$manifestDependencies += [ordered]@{
  id = $modelId; package = [string]$embeddingManifest.name; version = [string]$embeddingManifest.version
  license = [string]$embeddingManifest.license; homepage = [string]$embeddingManifest.homepage
  source = $embeddingManifest.source; localAssets = $true; locked = $true; assets = $modelManifestAssets
}

# First-party worker code is embedded as inert compressed data. Only the
# explicit user-triggered client decodes it and constructs an isolated worker.
$workerPath = Join-Path $Root "src/embedding-worker.js"
$workerBytes = Get-AssetBytes $workerPath $false
$workerStoredBytes = Compress-GzipBytes $workerBytes
if ($ids.ContainsKey("embedding-worker")) { throw "Reserved dependency id: embedding-worker" }
$assetBundle.dependencies["embedding-worker"] = [ordered]@{
  package = "best-shot-picker-embedding-worker"; version = [string]$appConfig.version
  assets = [ordered]@{ worker = [ordered]@{
    mime = "text/javascript"; compression = "gzip"; originalBytes = $workerBytes.Length
    storedBytes = $workerStoredBytes.Length; base64 = [Convert]::ToBase64String($workerStoredBytes)
  } }
}
$manifestDependencies += [ordered]@{
  id = "embedding-worker"; package = "best-shot-picker-embedding-worker"; version = [string]$appConfig.version
  license = "MIT"; firstParty = $true; assets = @([ordered]@{
    key = "worker"; path = "src/embedding-worker.js"; mime = "text/javascript"; compression = "gzip"
    bytes = $workerBytes.Length; storedBytes = $workerStoredBytes.Length; sha256 = (Get-Sha256FileHex $workerPath)
  })
}

# Short face model and its unchanged detector bundle are checked-in assets.
# Their provenance is recorded separately; the build never acquires a model.
$faceAssets = [ordered]@{}
$faceManifestAssets = @()
$faceKeys = @{}
$faceAssetRoot = Split-Path -Parent $FaceManifestPath
foreach ($asset in @($faceManifest.assets)) {
  $key = Get-SafeId ([string]$asset.key)
  if ($faceKeys.ContainsKey($key)) { throw "Duplicate face asset key: $key" }
  $faceKeys[$key] = $true
  if ([string]$asset.sha256 -notmatch '^[a-f0-9]{64}$') { throw "Invalid face asset SHA-256: $key" }
  if ([long]$asset.bytes -le 0) { throw "Invalid face asset size: $key" }
  if ([string]$asset.compression -ne "gzip") { throw "Face asset compression must be gzip: $key" }
  $assetPath = Get-RelativeAssetPath $faceAssetRoot ([string]$asset.path)
  $bytes = Get-AssetBytes $assetPath $false
  $sha = Get-Sha256FileHex $assetPath
  if ($sha -ne [string]$asset.sha256) { throw "Face asset SHA-256 mismatch: $key. Refusing to build." }
  if ($bytes.Length -ne [long]$asset.bytes) { throw "Face asset size mismatch: $key. Refusing to build." }
  $storedBytes = Compress-GzipBytes $bytes
  $faceAssets[$key] = [ordered]@{
    mime = [string]$asset.mime; compression = "gzip"; originalBytes = $bytes.Length
    storedBytes = $storedBytes.Length; base64 = [Convert]::ToBase64String($storedBytes)
  }
  $faceManifestAssets += [ordered]@{
    key = $key; path = "assets/face-detection/" + [string]$asset.path; mime = [string]$asset.mime
    compression = "gzip"; bytes = $bytes.Length; storedBytes = $storedBytes.Length; sha256 = $sha
  }
}
if ($faceKeys.Count -ne 5) { throw "The face model requires exactly five reviewed local assets." }
foreach ($requiredKey in @("model", "weights", "detector", "license", "notices")) {
  if (-not $faceKeys.ContainsKey($requiredKey)) { throw "Required face asset is missing: $requiredKey" }
}
$faceWorkerPath = Join-Path $Root "src/face-worker.js"
$faceWorkerBytes = Get-AssetBytes $faceWorkerPath $false
$faceWorkerStoredBytes = Compress-GzipBytes $faceWorkerBytes
$faceAssets["worker"] = [ordered]@{
  mime = "text/javascript"; compression = "gzip"; originalBytes = $faceWorkerBytes.Length
  storedBytes = $faceWorkerStoredBytes.Length; base64 = [Convert]::ToBase64String($faceWorkerStoredBytes)
}
$faceManifestAssets += [ordered]@{
  key = "worker"; path = "src/face-worker.js"; mime = "text/javascript"; compression = "gzip"
  bytes = $faceWorkerBytes.Length; storedBytes = $faceWorkerStoredBytes.Length
  sha256 = (Get-Sha256FileHex $faceWorkerPath); firstParty = $true; license = "MIT"
}
if ($ids.ContainsKey("face-detection")) { throw "Reserved dependency id: face-detection" }
$assetBundle.dependencies["face-detection"] = [ordered]@{
  package = [string]$faceManifest.name; version = [string]$faceManifest.version; assets = $faceAssets
}
$manifestDependencies += [ordered]@{
  id = "face-detection"; package = [string]$faceManifest.name; version = [string]$faceManifest.version
  license = [string]$faceManifest.license; homepage = [string]$faceManifest.homepage
  source = $faceManifest.source; detectorPackage = $faceManifest.package
  localAssets = $true; locked = $true; assets = $faceManifestAssets
}

$manifest = [ordered]@{
  schemaVersion = 2
  builder = "single-html-app-template/1.3"
  generatedAtUtc = [DateTime]::UtcNow.ToString("o")
  app = [ordered]@{
    name = [string]$appConfig.name
    slug = [string]$appConfig.slug
    version = [string]$appConfig.version
  }
  dependencies = $manifestDependencies
}

Write-Step "Generating standalone HTML"
$template = [System.IO.File]::ReadAllText($TemplatePath, [System.Text.Encoding]::UTF8)
$template = & (Join-Path $Root 'scripts/expand-app-info.ps1') -Template $template -Timestamp $manifest.generatedAtUtc
$assetBundleJson = ConvertTo-SafeJson $assetBundle 50
$coreSource = [System.IO.File]::ReadAllText((Join-Path $Root "src/core.js"), [System.Text.Encoding]::UTF8)
$groupingSource = [System.IO.File]::ReadAllText((Join-Path $Root "src/grouping.js"), [System.Text.Encoding]::UTF8)
$qualitySource = [System.IO.File]::ReadAllText((Join-Path $Root "src/quality.js"), [System.Text.Encoding]::UTF8)
$similaritySource = [System.IO.File]::ReadAllText((Join-Path $Root "src/similarity.js"), [System.Text.Encoding]::UTF8)
$embeddingClientSource = [System.IO.File]::ReadAllText((Join-Path $Root "src/embedding-worker-client.js"), [System.Text.Encoding]::UTF8)
$faceClientSource = [System.IO.File]::ReadAllText((Join-Path $Root "src/face-worker-client.js"), [System.Text.Encoding]::UTF8)
$faceGeometrySource = [System.IO.File]::ReadAllText((Join-Path $Root "src/face-geometry.js"), [System.Text.Encoding]::UTF8)
$appSource = [System.IO.File]::ReadAllText((Join-Path $Root "src/app.js"), [System.Text.Encoding]::UTF8)
if ($coreSource -match '(?i)</script' -or $appSource -match '(?i)</script' -or $groupingSource -match '(?i)</script' -or $qualitySource -match '(?i)</script' -or $similaritySource -match '(?i)</script' -or $embeddingClientSource -match '(?i)</script' -or $faceClientSource -match '(?i)</script' -or $faceGeometrySource -match '(?i)</script') { throw "App source must not contain closing script tags." }
$replacements = [ordered]@{
  "__BEST_SHOT_CORE_JS__" = $coreSource
  "__BEST_SHOT_GROUPING_JS__" = $groupingSource
  "__BEST_SHOT_QUALITY_JS__" = $qualitySource
  "__BEST_SHOT_SIMILARITY_JS__" = $similaritySource
  "__BEST_SHOT_EMBEDDING_CLIENT_JS__" = $embeddingClientSource
  "__BEST_SHOT_FACE_CLIENT_JS__" = $faceClientSource
  "__BEST_SHOT_FACE_GEOMETRY_JS__" = $faceGeometrySource
  "__BEST_SHOT_APP_JS__" = $appSource
  "__APP_CONFIG_JSON__" = ConvertTo-SafeJson $appConfig 20
  "__BUILD_MANIFEST_JSON__" = ConvertTo-SafeJson $manifest 40
  "__EMBEDDED_ASSET_BUNDLE_JSON__" = $assetBundleJson
  "__APP_ICON_DATA_URI__" = $appIconDataUri
}
$replacementExpectedCounts = @{
  "__BEST_SHOT_CORE_JS__" = 1
  "__BEST_SHOT_GROUPING_JS__" = 1
  "__BEST_SHOT_QUALITY_JS__" = 1
  "__BEST_SHOT_SIMILARITY_JS__" = 1
  "__BEST_SHOT_EMBEDDING_CLIENT_JS__" = 1
  "__BEST_SHOT_FACE_CLIENT_JS__" = 1
  "__BEST_SHOT_FACE_GEOMETRY_JS__" = 1
  "__BEST_SHOT_APP_JS__" = 1
  "__APP_CONFIG_JSON__" = 1
  "__BUILD_MANIFEST_JSON__" = 1
  "__EMBEDDED_ASSET_BUNDLE_JSON__" = 1
  "__APP_ICON_DATA_URI__" = 2
}

foreach ($entry in $replacements.GetEnumerator()) {
  $count = ([regex]::Matches($template, [regex]::Escape($entry.Key))).Count
  $expectedCount = [int]$replacementExpectedCounts[$entry.Key]
  if ($count -ne $expectedCount) {
    throw "Template placeholder $($entry.Key) must occur exactly $expectedCount time(s); found $count."
  }
  $template = $template.Replace($entry.Key, [string]$entry.Value)
}

$outputDirectory = Split-Path -Parent $OutputPath
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
[System.IO.File]::WriteAllText($OutputPath, $template, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText((Join-Path $outputDirectory "dependency-manifest.json"), ($manifest | ConvertTo-Json -Depth 40), (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText((Join-Path $outputDirectory ".nojekyll"), "", (New-Object System.Text.UTF8Encoding($false)))

& $VerifyPath `
  -Path $OutputPath `
  -RequireNetworkBlock ([bool]$appConfig.build.blockRuntimeNetwork) `
  -ForbiddenPlaceholders @($replacements.Keys)

if (-not [string]::IsNullOrWhiteSpace($rootHtmlOutputPath)) {
  [System.IO.File]::Copy($OutputPath, $rootHtmlOutputPath, $true)
}

$selfExtractEnabled = $false
$selfExtractOutputPath = ""
if (-not $SkipSelfExtract -and ($appConfig.build.PSObject.Properties.Name -contains "selfExtract")) {
  $selfExtractConfig = $appConfig.build.selfExtract
  if ($selfExtractConfig -and ($selfExtractConfig.PSObject.Properties.Name -contains "enabled")) {
    $selfExtractEnabled = [bool]$selfExtractConfig.enabled
  }
  if ($selfExtractEnabled) {
    if (-not ($selfExtractConfig.PSObject.Properties.Name -contains "output")) {
      throw "app.config.json: build.selfExtract.output is required when self-extract output is enabled."
    }
    if ($OutputPathWasSpecified) {
      $customDirectory = Split-Path -Parent $OutputPath
      $customBaseName = [System.IO.Path]::GetFileNameWithoutExtension($OutputPath)
      $selfExtractOutputPath = Join-Path $customDirectory ($customBaseName + ".self-extract.html")
    } else {
      $configuredSelfExtractOutput = [string]$selfExtractConfig.output
      if ([string]::IsNullOrWhiteSpace($configuredSelfExtractOutput)) {
        throw "app.config.json: build.selfExtract.output cannot be empty."
      }
      $selfExtractOutputPath = if ([System.IO.Path]::IsPathRooted($configuredSelfExtractOutput)) {
        $configuredSelfExtractOutput
      } else {
        Join-Path $Root $configuredSelfExtractOutput
      }
    }

    Write-Step "Generating self-extracting HTML"
    & $SelfExtractBuilderPath `
      -InputPath $OutputPath `
      -OutputPath $selfExtractOutputPath `
      -AppName ([string]$appConfig.name) `
      -AppNameJa ([string]$appConfig.nameJa)
  }
}

$readableBytes = (Get-Item $OutputPath).Length
$selfExtractBytes = 0
if ($selfExtractEnabled -and (Test-Path $selfExtractOutputPath)) { $selfExtractBytes = (Get-Item $selfExtractOutputPath).Length }
$assetRawBytes = 0
$assetStoredBytes = 0
$sizeAssets = @()
foreach ($dependencyEntry in $manifestDependencies) {
  foreach ($assetEntry in @($dependencyEntry.assets)) {
    $assetRawBytes += [long]$assetEntry.bytes
    $assetStoredBytes += [long]$assetEntry.storedBytes
    $sizeAssets += [ordered]@{
      dependency = [string]$dependencyEntry.id
      key = [string]$assetEntry.key
      compression = [string]$assetEntry.compression
      originalBytes = [long]$assetEntry.bytes
      storedBytes = [long]$assetEntry.storedBytes
    }
  }
}
$sizeReport = [ordered]@{
  schemaVersion = 1
  generatedAtUtc = [DateTime]::UtcNow.ToString("o")
  readableHtmlBytes = [long]$readableBytes
  selfExtractHtmlBytes = [long]$selfExtractBytes
  embeddedAssetOriginalBytes = [long]$assetRawBytes
  embeddedAssetStoredBytes = [long]$assetStoredBytes
  embeddedAssetSavedBytes = [long]($assetRawBytes - $assetStoredBytes)
  assets = $sizeAssets
}
$sizeReportPath = Join-Path (Split-Path -Parent $OutputPath) "build-size-report.json"
[System.IO.File]::WriteAllText($sizeReportPath, ($sizeReport | ConvertTo-Json -Depth 20), (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "[Size] Readable HTML: $([Math]::Round($readableBytes / 1MB, 2)) MB"
if ($selfExtractBytes -gt 0) { Write-Host "[Size] Self-extract HTML: $([Math]::Round($selfExtractBytes / 1MB, 2)) MB" }
Write-Host "[Size] Embedded assets: $([Math]::Round($assetRawBytes / 1MB, 2)) MB raw -> $([Math]::Round($assetStoredBytes / 1MB, 2)) MB stored"
Write-Host "[Size] Report: $sizeReportPath"

if ($appConfig.build.PSObject.Properties.Name -contains "sizeBudget" -and $appConfig.build.sizeBudget) {
  $readableBudget = Get-OptionalNumber $appConfig.build.sizeBudget "readableWarningMb" 0
  $selfExtractBudget = Get-OptionalNumber $appConfig.build.sizeBudget "selfExtractWarningMb" 0
  $readableMb = $readableBytes / 1MB
  $selfExtractMb = $selfExtractBytes / 1MB
  if ($readableBudget -gt 0 -and $readableMb -gt $readableBudget) {
    Write-Warning ("Readable HTML size {0:N2} MB exceeds warning budget {1:N2} MB." -f $readableMb, $readableBudget)
  }
  if ($selfExtractBytes -gt 0 -and $selfExtractBudget -gt 0 -and $selfExtractMb -gt $selfExtractBudget) {
    Write-Warning ("Self-extract HTML size {0:N2} MB exceeds warning budget {1:N2} MB." -f $selfExtractMb, $selfExtractBudget)
  }
}

$outputHash = Get-Sha256FileHex $OutputPath
$outputSizeMb = [Math]::Round($readableBytes / 1MB, 2)
Write-Host ""
Write-Host "[OK] Standalone HTML: $OutputPath" -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($rootHtmlOutputPath)) {
  Write-Host "[OK] Repository-root HTML: $rootHtmlOutputPath" -ForegroundColor Green
}
Write-Host "[OK] Size: $outputSizeMb MB"
Write-Host "[OK] SHA-256: $outputHash"
Write-Host "[OK] Fetch/XHR/WebSocket-style runtime network access is blocked by CSP."
if ($selfExtractEnabled) {
  Write-Host "[OK] Self-extracting HTML: $selfExtractOutputPath" -ForegroundColor Green
}
