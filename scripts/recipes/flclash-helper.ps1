param([Parameter(Mandatory=$true)][ValidateSet('install','remove')][string]$Action,[Parameter(Mandatory=$true)][string]$Root,[Parameter(Mandatory=$true)][string]$Data)
$ErrorActionPreference='Stop'
$name='FlClashHelperService'
$helper=Join-Path $Root "$name.exe"
$target=Join-Path ([Environment]::GetFolderPath('ProgramFiles')) "$name\$name.exe"
$marker=Join-Path $Data 'piko-flclash-service.json'
$owner=[Security.Principal.WindowsIdentity]::GetCurrent().User.Value
$parent=Split-Path -Parent $Root
function Read-HelperPath {
    $image=[Microsoft.Win32.Registry]::GetValue("HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\$name",'ImagePath',$null)
    if (!$image) {
        if (Get-Service -Name $name -ErrorAction SilentlyContinue) { throw 'Missing FlClash service image path' }
        return
    }
    if ($image -notmatch '^"?([^"\r\n]+\.exe)"?\s+--owner-sid\s+"?(S-1-[0-9-]+)"?$' -or $Matches[2] -ne $owner) {
        throw 'Unexpected FlClash service command or owner. Refusing to change the service.'
    }
    return $Matches[1]
}
function Read-Digest([string]$Path) {
    $stream=[IO.File]::OpenRead($Path)
    $sha=[Security.Cryptography.SHA256]::Create()
    try { return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','') }
    finally { $sha.Dispose(); $stream.Dispose() }
}
$path=Read-HelperPath
$record=$null
if (Test-Path -LiteralPath $marker) {
    $record=[IO.File]::ReadAllText($marker) | ConvertFrom-Json
    if ($record.executable -ne $target -or $record.owner -ne $owner) { throw 'FlClash service ownership record mismatch' }
}
if ($path -eq $target) {
    $digest=Read-Digest $target
    if ($record) {
        if ($record.digest -ne $digest) { throw 'Registered helper changed outside Piko' }
    } elseif ($Action -ne 'install' -or (Read-Digest (Join-Path $parent "current\$name.exe")) -ne $digest) {
        throw 'External FlClash installation. Refusing to replace it.'
    }
} elseif ($path) {
    # Only the original user's legacy, versioned Piko service may migrate.
    $legacy='^'+[regex]::Escape($parent)+'\\\d+(?:\.\d+)+\\FlClashHelperService\.exe$'
    if ($record -or $Action -ne 'install' -or $path -notmatch $legacy) { throw 'External FlClash service path' }
}
if ($Action -eq 'remove') {
    if (!$record) { throw 'Missing FlClash service ownership record' }
    if ($path) {
        & $helper uninstall
        if ($LASTEXITCODE -ne 0 -or (Read-HelperPath)) { throw 'Helper service removal failed' }
    }
    Remove-Item -LiteralPath $marker
    return
}
$manifest=[IO.File]::ReadAllText((Join-Path $Root 'manifest.json')) | ConvertFrom-Json
if ((Read-Digest (Join-Path $Root 'FlClashCore.exe')) -ne $manifest.coreSha256) { throw 'Invalid bundled FlClash core' }
# The official installer deploys the helper and its matching Core to Program Files.
& $helper install --owner-pid $PID
if ($LASTEXITCODE -ne 0) { throw "Helper service install failed: $LASTEXITCODE" }
if ((Read-HelperPath) -ne $target -or (Get-Service -Name $name).Status -ne 'Running' -or (Read-Digest $target) -ne (Read-Digest $helper) -or (Read-Digest (Join-Path (Split-Path -Parent $target) 'FlClashCore.exe')) -ne $manifest.coreSha256) {
    throw 'FlClash helper verification failed'
}
@{executable=$target;owner=$owner;digest=(Read-Digest $target)} | ConvertTo-Json | Set-Content -LiteralPath $marker -Encoding UTF8
