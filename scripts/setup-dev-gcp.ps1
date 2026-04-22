# Setup de desarrollo local conectando a Cloud SQL (GCP)
# Ejecutar UNA sola vez: .\scripts\setup-dev-gcp.ps1

$PROJECT = "ikservices-crm"
$ErrorActionPreference = "Stop"

Write-Host "`n=== Setup Dev GCP ===" -ForegroundColor Cyan

# 1. Obtener contrasena de Secret Manager
Write-Host "`n[1/3] Obteniendo contrasena de Secret Manager..." -ForegroundColor Yellow
$password = gcloud secrets versions access latest --secret=ikservices-db-password --project=$PROJECT
if (!$password) {
    Write-Error "No se pudo obtener la contrasena. Verifica que gcloud esta autenticado."
    exit 1
}
Write-Host "     OK - Contrasena obtenida" -ForegroundColor Green

# 2. Actualizar apps/backend/.env
Write-Host "`n[2/3] Actualizando apps/backend/.env..." -ForegroundColor Yellow
$envPath = Join-Path $PSScriptRoot "..\apps\backend\.env"
$content = Get-Content $envPath -Raw
$content = $content -replace 'DB_PASSWORD=.*(\r?\n)', "DB_PASSWORD=$password`$1"
Set-Content $envPath $content.TrimEnd() -Encoding utf8 -NoNewline
Add-Content $envPath "`n" -Encoding utf8
Write-Host "     OK - .env actualizado" -ForegroundColor Green

# 3. Instalar cloud-sql-proxy via gcloud components (si no esta instalado)
Write-Host "`n[3/3] Verificando cloud-sql-proxy..." -ForegroundColor Yellow
$proxyCheck = gcloud components list --filter="id=cloud-sql-proxy" --format="value(state.name)" 2>$null
if ($proxyCheck -ne "Installed") {
    Write-Host "     Instalando cloud-sql-proxy..." -ForegroundColor Yellow
    gcloud components install cloud-sql-proxy --quiet
}
Write-Host "     OK - cloud-sql-proxy listo" -ForegroundColor Green

Write-Host "`n=== Setup completado ===" -ForegroundColor Cyan
Write-Host "Ahora en UNA terminal corre el proxy:" -ForegroundColor White
Write-Host "  .\scripts\start-proxy.ps1" -ForegroundColor Yellow
Write-Host "Y en OTRA terminal arranca el dev server:" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor Yellow
