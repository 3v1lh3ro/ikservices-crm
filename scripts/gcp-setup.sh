#!/bin/bash
# Script de setup inicial GCP — corre UNA sola vez
# Uso: bash scripts/gcp-setup.sh
set -euo pipefail

# ── CONFIG — editar antes de correr ──────────────────────────────────────────
PROJECT_ID="ikservices-crm"          # Cambiar al ID de tu proyecto GCP
REGION="us-central1"
DB_INSTANCE="ikservices-db"
DB_PASSWORD="$(openssl rand -base64 24)"   # Se genera automático
JWT_SECRET="$(openssl rand -base64 48)"    # Se genera automático
# ─────────────────────────────────────────────────────────────────────────────

echo "=== Proyecto: $PROJECT_ID | Region: $REGION ==="

# 1. Seleccionar proyecto
gcloud config set project "$PROJECT_ID"

# 2. Habilitar APIs necesarias
echo ">> Habilitando APIs..."
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  cloudbuild.googleapis.com \
  --quiet

# 3. Artifact Registry
echo ">> Creando Artifact Registry..."
gcloud artifacts repositories create ikservices-crm \
  --repository-format=docker \
  --location="$REGION" \
  --description="IKServices CRM Docker images" \
  --quiet || echo "Ya existe, continuando..."

# 4. Autenticar Docker con Artifact Registry
gcloud auth configure-docker "${REGION}-docker.pkg.dev" --quiet

# 5. Cloud SQL — db-f1-micro es la instancia mas economica (~$7/mes)
echo ">> Creando Cloud SQL PostgreSQL (puede tardar 3-5 minutos)..."
gcloud sql instances create "$DB_INSTANCE" \
  --database-version=POSTGRES_16 \
  --edition=ENTERPRISE \
  --tier=db-f1-micro \
  --region="$REGION" \
  --storage-type=SSD \
  --storage-size=10GB \
  --storage-auto-increase \
  --no-backup \
  --quiet || echo "Ya existe, continuando..."

# 6. Crear base de datos y usuario
echo ">> Creando base de datos y usuario..."
gcloud sql databases create ikservices_crm \
  --instance="$DB_INSTANCE" \
  --quiet || echo "Ya existe, continuando..."

gcloud sql users create ikservices \
  --instance="$DB_INSTANCE" \
  --password="$DB_PASSWORD" \
  --quiet || echo "Ya existe, continuando..."

# 7. Guardar secretos en Secret Manager
echo ">> Guardando secretos..."
echo -n "$DB_PASSWORD" | gcloud secrets create ikservices-db-password \
  --data-file=- \
  --quiet || \
  echo -n "$DB_PASSWORD" | gcloud secrets versions add ikservices-db-password \
    --data-file=-

echo -n "$JWT_SECRET" | gcloud secrets create ikservices-jwt-secret \
  --data-file=- \
  --quiet || \
  echo -n "$JWT_SECRET" | gcloud secrets versions add ikservices-jwt-secret \
    --data-file=-

# 8. IAM: Cloud Run SA puede leer secretos y conectar a Cloud SQL
echo ">> Configurando permisos IAM..."
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA}" \
  --role="roles/secretmanager.secretAccessor" \
  --quiet

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA}" \
  --role="roles/cloudsql.client" \
  --quiet

# 9. Cloud Build SA puede deployar Cloud Run
CB_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"
for role in roles/run.admin roles/iam.serviceAccountUser roles/artifactregistry.writer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:${CB_SA}" \
    --role="$role" \
    --quiet
done

echo ""
echo "========================================="
echo "✅ Setup completado"
echo "========================================="
echo "DB_PASSWORD guardado en Secret Manager: ikservices-db-password"
echo "JWT_SECRET guardado en Secret Manager:  ikservices-jwt-secret"
echo ""
echo "SIGUIENTE PASO:"
echo "1. Conecta tu repo GitHub a Cloud Build en:"
echo "   https://console.cloud.google.com/cloud-build/triggers"
echo "2. Crea un trigger apuntando a cloudbuild.yaml"
echo "3. Actualiza _VITE_API_URL en cloudbuild.yaml con la URL real del backend"
echo "   (disponible despues del primer deploy del backend)"
echo "========================================="
