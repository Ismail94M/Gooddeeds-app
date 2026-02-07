#!/usr/bin/env bash
# ============================================
# GoodDeeds — Teardown Script
# Deletes all AWS resources cleanly
# ============================================
set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
PROJECT_NAME="${PROJECT_NAME:-gooddeeds}"
ENVIRONMENT="${ENVIRONMENT:-production}"
STACK_NAME="${PROJECT_NAME}-${ENVIRONMENT}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()   { echo -e "${BLUE}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

echo ""
echo -e "${RED}⚠️  WARNING: This will DELETE all AWS resources for GoodDeeds ${ENVIRONMENT}${NC}"
echo ""
echo "  Stack:  ${STACK_NAME}"
echo "  Region: ${AWS_REGION}"
echo ""
read -rp "Type 'DELETE' to confirm: " CONFIRM

if [ "${CONFIRM}" != "DELETE" ]; then
  echo "Aborted."
  exit 0
fi

# =============================================
# SCALE DOWN ECS SERVICES (faster deletion)
# =============================================
log "Scaling down ECS services..."
CLUSTER="${PROJECT_NAME}-cluster-${ENVIRONMENT}"

for service in "backend" "frontend"; do
  SERVICE_NAME="${PROJECT_NAME}-${service}-${ENVIRONMENT}"
  aws ecs update-service \
    --cluster "${CLUSTER}" \
    --service "${SERVICE_NAME}" \
    --desired-count 0 \
    --region "${AWS_REGION}" 2>/dev/null && ok "Scaled down ${service}" || warn "${service} service not found"
done

sleep 10

# =============================================
# CLEAN ECR REPOSITORIES (must be empty to delete)
# =============================================
log "Cleaning ECR repositories..."
for repo in "${PROJECT_NAME}-backend" "${PROJECT_NAME}-frontend"; do
  IMAGES=$(aws ecr list-images --repository-name "${repo}" --region "${AWS_REGION}" \
    --query 'imageIds[*]' --output json 2>/dev/null || echo "[]")

  if [ "${IMAGES}" != "[]" ] && [ -n "${IMAGES}" ]; then
    aws ecr batch-delete-image \
      --repository-name "${repo}" \
      --image-ids "${IMAGES}" \
      --region "${AWS_REGION}" 2>/dev/null && ok "Cleaned ${repo}" || warn "Failed to clean ${repo}"
  fi
done

# =============================================
# DELETE CLOUDFORMATION STACK
# =============================================
log "Deleting CloudFormation stack: ${STACK_NAME}..."

aws cloudformation delete-stack \
  --stack-name "${STACK_NAME}" \
  --region "${AWS_REGION}"

log "Waiting for stack deletion (this may take 10-15 minutes)..."

aws cloudformation wait stack-delete-complete \
  --stack-name "${STACK_NAME}" \
  --region "${AWS_REGION}" && ok "Stack deleted!" || error "Stack deletion failed. Check the AWS Console."

echo ""
echo -e "${GREEN}🗑️  All GoodDeeds AWS resources have been deleted.${NC}"
echo ""
