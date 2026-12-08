param(
    [Parameter(Mandatory = $true, HelpMessage = "IP или домен сервера")]
    [string]$ServerHost,

    [string]$User = "root",
    [int]$Port = 22,
    [string]$RemotePath = "/var/www/serverwatch",
    [string]$Key = ""
)

# Собирает сайт локально и заливает готовые файлы на сервер по SSH.
# Запуск:  .\deploy\deploy.ps1 -ServerHost 203.0.113.10 -User root

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $projectRoot

Write-Host "== 1/4 Сборка сайта ==" -ForegroundColor Cyan
npm run build
if (-not (Test-Path "dist\index.html")) {
    throw "Сборка не создала dist\index.html — проверьте вывод npm run build."
}

Write-Host "== 2/4 Упаковка dist ==" -ForegroundColor Cyan
$archive = Join-Path $env:TEMP "serverwatch-dist.tar.gz"
if (Test-Path $archive) { Remove-Item $archive -Force }
tar -czf $archive -C dist .
Write-Host ("Архив: {0:N1} МБ" -f ((Get-Item $archive).Length / 1MB))

$sshArgs = @("-p", "$Port")
if ($Key) { $sshArgs += @("-i", $Key) }
$target = "$User@$ServerHost"

Write-Host "== 3/4 Загрузка на $target ==" -ForegroundColor Cyan
scp @sshArgs $archive "${target}:/tmp/serverwatch-dist.tar.gz"

Write-Host "== 4/4 Распаковка в $RemotePath ==" -ForegroundColor Cyan
$remote = "sudo mkdir -p $RemotePath && sudo tar -xzf /tmp/serverwatch-dist.tar.gz -C $RemotePath && rm -f /tmp/serverwatch-dist.tar.gz && ls $RemotePath"
ssh @sshArgs $target $remote

Write-Host ""
Write-Host "Готово: файлы лежат в $RemotePath" -ForegroundColor Green
Write-Host "Если nginx уже настроен на этот каталог — сайт сразу обновился."
Write-Host "Откройте в браузере: http://$ServerHost"
