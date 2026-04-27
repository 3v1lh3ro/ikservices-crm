# Inicia el Cloud SQL Auth Proxy para desarrollo local

$PROJECT = "ikservices-crm"
$INSTANCE = "${PROJECT}:us-central1:ikservices-db"
$PORT = 15432
$ACCOUNT = "gerenteiks8@gmail.com"

# Asegura cuenta correcta y refresca ADC
gcloud config set account $ACCOUNT --quiet 2>$null
Copy-Item "$env:APPDATA\gcloud\legacy_credentials\$ACCOUNT\adc.json" `
          "$env:APPDATA\gcloud\application_default_credentials.json" -Force

Write-Host "Cloud SQL Proxy -> ${INSTANCE} on localhost:${PORT}" -ForegroundColor Cyan
cloud-sql-proxy $INSTANCE --port $PORT
