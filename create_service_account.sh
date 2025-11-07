#!/bin/bash

# This script creates a service account for a creative studio environment with all necessary permissions.
# Usage: ./create_service_account.sh <STUDIO_NAME> <PROJECT_ID> <REGION>

if [ $# -ne 3 ]; then
    echo "Usage: $0 <STUDIO_NAME> <PROJECT_ID> <REGION>"
    exit 1
fi

STUDIO_NAME=$1
PROJECT_ID=$2
REGION=$3
SA_NAME="sa-${STUDIO_NAME}-creative-studio"
SA_ID="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# Create service account
echo "Creating service account: ${SA_NAME}"
gcloud iam service-accounts create ${SA_NAME} \
    --description="Service account for ${STUDIO_NAME} creative studio" \
    --display-name="${SA_NAME}" \
    --project=${PROJECT_ID}

# Assign necessary roles
echo "Assigning roles to service account: ${SA_ID}"

# Vertex AI User (for model access)
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
    --member="serviceAccount:${SA_ID}" \
    --role="roles/aiplatform.user"

# Storage Object User (for reading/writing media files)
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
    --member="serviceAccount:${SA_ID}" \
    --role="roles/storage.objectUser"

# Cloud Run Invoker (for accessing Cloud Run services)
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
    --member="serviceAccount:${SA_ID}" \
    --role="roles/run.invoker"

# Firestore User (for metadata storage)
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
    --member="serviceAccount:${SA_ID}" \
    --role="roles/datastore.user"

# Create key file
echo "Creating key file for service account: ${SA_NAME}.json"
gcloud iam service-accounts keys create ${SA_NAME}.json \
    --iam-account=${SA_ID} \
    --project=${PROJECT_ID}

echo "Service account creation completed successfully!"
echo "Service Account ID: ${SA_ID}"
echo "Key File: ${SA_NAME}.json"
echo "Please store the key file securely."