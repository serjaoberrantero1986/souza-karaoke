param(
  [Parameter(Mandatory=$true)][string]$Source,
  [int]$Seconds = 20,
  [long]$MemoryLimitBytes = 6442450944,
  [long]$MinimumFreeMemoryBytes = 8589934592
)
$ErrorActionPreference = 'Stop'
if ($Seconds -ne 0 -and ($Seconds -lt 5 -or $Seconds -gt 60)) { throw 'Use zero para a faixa completa ou de 5 a 60 segundos.' }
if ($MemoryLimitBytes -lt 1073741824 -or $MinimumFreeMemoryBytes -lt $MemoryLimitBytes) { throw 'Limites de memória inválidos.' }
$freeMemoryBytes = [long](Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory * 1024
if ($freeMemoryBytes -lt $MinimumFreeMemoryBytes) {
  throw "RAM livre insuficiente para o ensaio: $freeMemoryBytes bytes; exigidos $MinimumFreeMemoryBytes bytes. Nenhum processo foi iniciado."
}
$workspace = (Resolve-Path '.').Path
$python = Join-Path $workspace '.studio-venv312/Scripts/python.exe'
$script = Join-Path $workspace 'tools/studio/separate.py'
$models = Join-Path $workspace '.studio-data/models'
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
if (!(Test-Path -LiteralPath $python) -or !(Test-Path -LiteralPath $models)) { throw 'Ambiente local indisponível.' }
$output = Join-Path $workspace '.w05-benchmark'
if (Test-Path -LiteralPath $output) { throw 'A pasta do ensaio já existe. Preserve-a antes de continuar.' }
New-Item -ItemType Directory -Path $output | Out-Null
$env:KARAOKE_STUDIO_DATA = $output
$env:KARAOKE_STUDIO_MODELS = $models
$start = Get-Date
$arguments = @('"' + $script + '"','"' + $sourcePath + '"')
if ($Seconds -gt 0) { $arguments += @('--start','30','--duration',"$Seconds") }
$process = Start-Process -FilePath $python -ArgumentList $arguments -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $output 'stdout.txt') -RedirectStandardError (Join-Path $output 'stderr.txt')
$samples = [System.Collections.Generic.List[object]]::new()
$stoppedForMemory = $false
while (!$process.HasExited) {
  $tree = @($process.Id)
  $all = @(Get-CimInstance Win32_Process -Filter "name='python.exe' or name='ffmpeg.exe'" -ErrorAction SilentlyContinue)
  do {
    $old = $tree.Count
    $tree += @($all | Where-Object { $tree -contains $_.ParentProcessId } | Select-Object -ExpandProperty ProcessId)
    $tree = @($tree | Select-Object -Unique)
  } while ($tree.Count -gt $old)
  $running = @(Get-Process -Id $tree -ErrorAction SilentlyContinue)
  $bytes = ($running | Measure-Object -Property WorkingSet64 -Sum).Sum
  $cpu = ($running | Measure-Object -Property CPU -Sum).Sum
  $files = @(Get-ChildItem -LiteralPath $output -File -Recurse -ErrorAction SilentlyContinue)
  $disk = ($files | Measure-Object -Property Length -Sum).Sum
  $samples.Add([pscustomobject]@{at=(Get-Date).ToString('o');rssBytes=[long]$bytes;cpuSeconds=[double]$cpu;diskBytes=[long]$disk;processes=$running.Count})
  if ($bytes -ge $MemoryLimitBytes) {
    $stoppedForMemory = $true
    $tree | Sort-Object -Descending | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    break
  }
  Start-Sleep -Milliseconds 500
  $process.Refresh()
}
$samples | Export-Csv -LiteralPath (Join-Path $output 'samples.csv') -NoTypeInformation
$process.WaitForExit()
$lines = @(Get-Content -LiteralPath (Join-Path $output 'stdout.txt') -Encoding UTF8)
$manifest = Get-ChildItem -LiteralPath (Join-Path $output 'jobs') -Filter manifest.json -Recurse | Select-Object -First 1
$status = if ($stoppedForMemory) { 'stopped_memory_limit' } elseif ($manifest) { (Get-Content -LiteralPath $manifest.FullName -Raw | ConvertFrom-Json).status } else { 'missing' }
[pscustomobject]@{status=$status;wallSeconds=[math]::Round(((Get-Date)-$start).TotalSeconds,2);peakObservedBytes=($samples | Measure-Object rssBytes -Maximum).Maximum;peakObservedDiskBytes=($samples | Measure-Object diskBytes -Maximum).Maximum;samples=$samples.Count;milestones=@($lines | Where-Object { $_ -match '^Separando|^Projeto:' } | ForEach-Object { $_.ToString() })} | ConvertTo-Json -Depth 3
