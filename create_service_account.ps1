param(
    [Parameter(Mandatory=$true)]
    [string]$StudioName,
    [Parameter(Mandatory=$true)]
    [string]$ProjectId,
    [Parameter(Mandatory=$true)]
    [string]$Region
)

$SaName = "sa-${StudioName}-creative-studio"
$SaId = "${SaName}@${ProjectId}.iam.gserviceaccount.com"

# Create service account
Write-Host "Creating service account: $SaName" -ForegroundColor Cyan
gcloud iam service-accounts create $SaName `
    --description="Service account for $StudioName creative studio" `
    --display-name="$SaName" `
    --project=$ProjectId

# Assign necessary roles
Write-Host "`nAssigning roles to service account: $SaId" -ForegroundColor Cyan

# Vertex AI User (for model access)
Write-Host "Assigning roles/aiplatform.user..." -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$SaId" `
    --role="roles/aiplatform.user"

# Storage Object User (for reading/writing media files)
Write-Host "Assigning roles/storage.objectUser..." -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$SaId" `
    --role="roles/storage.objectUser"

# Cloud Run Invoker (for accessing Cloud Run services)
Write-Host "Assigning roles/run.invoker..." -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$SaId" `
    --role="roles/run.invoker"

# Firestore User (for metadata storage)
Write-Host "Assigning roles/datastore.user..." -ForegroundColor Yellow
gcloud projects add-iam-policy-binding $ProjectId `
    --member="serviceAccount:$SaId" `
    --role="roles/datastore.user"

# Create key file
Write-Host "`nCreating key file for service account" -ForegroundColor Cyan
$KeyFileName = "${SaName}.json"
gcloud iam service-accounts keys create $KeyFileName `
    --iam-account=$SaId `
    --project=$ProjectId

Write-Host "`n✅ Service account creation completed successfully!" -ForegroundColor Green
Write-Host "Service Account ID: $SaId"
Write-Host "Key File: $KeyFileName"
Write-Host "`n💡 Please store the key file securely and never commit it to version control!" -ForegroundColor Yellow