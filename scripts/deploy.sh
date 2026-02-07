#!/usr/bin/env bash
# ============================================
# GoodDeeds — Quick Deploy Script
# Builds, pushes, and updates ECS services
# ============================================
set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
PROJECT_NAME="${PROJECT_NAME:-gooddeeds}"
ENVIRONMENT="${ENVIRONMENT:-production}"
DEPLOY_TARGET="${1:-all}"   # all | backend | frontend

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()   { echo -e "${BLUE}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text 2>/dev/null) \
  || error "AWS credentials not configured"

ECR_BASE="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
CLUSTER="${PROJECT_NAME}-cluster-${ENVIRONMENT}"
TAG="$(git rev-parse --short HEAD)-$(date +%Y%m%d%H%M%S)"

log "Deploying: ${DEPLOY_TARGET} | Tag: ${TAG}"

# Login to ECR
aws ecr get-login-password --region "${AWS_REGION}" | \
  docker login --username AWS --password-stdin "${ECR_BASE}"

# =============================================
# Backend Deploy
# =============================================
deploy_backend() {
  local IMAGE="${ECR_BASE}/${PROJECT_NAME}-backend:${TAG}"

  log "Building backend..."
  docker build -f backend/Dockerfile -t "${IMAGE}" -t "${ECR_BASE}/${PROJECT_NAME}-backend:latest" backend/

  log "Pushing backend image..."
  docker push "${IMAGE}"
  docker push "${ECR_BASE}/${PROJECT_NAME}-backend:latest"

  log "Updating backend ECS service..."
  TASK_DEF=$(aws ecs describe-task-definition \
    --task-definition "${PROJECT_NAME}-backend-${ENVIRONMENT}" \
    --region "${AWS_REGION}" \
    --query 'taskDefinition')

  NEW_TASK_DEF=$(echo "${TASK_DEF}" | \
    jq --arg IMAGE "${IMAGE}" \
    '.containerDefinitions[0].image = $IMAGE | del(.taskDefinitionArn, .revision, .status, .requiresAttributes, .compatibilities, .registeredAt, .registeredBy)')

  NEW_TASK_DEF_ARN=$(echo "${NEW_TASK_DEF}" | \
    aws ecs register-task-definition \
      --region "${AWS_REGION}" \
      --cli-input-json file:///dev/stdin \
      --query 'taskDefinition.taskDefinitionArn' \
      --output text)

  aws ecs update-service \
    --cluster "${CLUSTER}" \
    --service "${PROJECT_NAME}-backend-${ENVIRONMENT}" \
    --task-definition "${NEW_TASK_DEF_ARN}" \
    --region "${AWS_REGION}" \
    --force-new-deployment > /dev/null

  ok "Backend deployed: ${IMAGE}"
}

# =============================================
# Frontend Deploy
# =============================================
deploy_frontend() {
  local IMAGE="${ECR_BASE}/${PROJECT_NAME}-frontend:${TAG}"

  log "Building frontend..."
  docker build -f frontend/Dockerfile \
    --build-arg VITE_API_URL="/api" \
    -t "${IMAGE}" \
    -t "${ECR_BASE}/${PROJECT_NAME}-frontend:latest" \
    frontend/

  log "Pushing frontend image..."
  docker push "${IMAGE}"
  docker push "${ECR_BASE}/${PROJECT_NAME}-frontend:latest"

  log "Updating frontend ECS service..."
  TASK_DEF=$(aws ecs describe-task-definition \
    --task-definition "${PROJECT_NAME}-frontend-${ENVIRONMENT}" \
    --region "${AWS_REGION}" \
    --query 'taskDefinition')

  NEW_TASK_DEF=$(echo "${TASK_DEF}" | \
    jq --arg IMAGE "${IMAGE}" \
    '.containerDefinitions[0].image = $IMAGE | del(.taskDefinitionArn, .revision, .status, .requiresAttributes, .compatibilities, .registeredAt, .registeredBy)')

  NEW_TASK_DEF_ARN=$(echo "${NEW_TASK_DEF}" | \
    aws ecs register-task-definition \
      --region "${AWS_REGION}" \
      --cli-input-json file:///dev/stdin \
      --query 'taskDefinition.taskDefinitionArn' \
      --output text)

  aws ecs update-service \
    --cluster "${CLUSTER}" \
    --service "${PROJECT_NAME}-frontend-${ENVIRONMENT}" \
    --task-definition "${NEW_TASK_DEF_ARN}" \
    --region "${AWS_REGION}" \
    --force-new-deployment > /dev/null

  ok "Frontend deployed: ${IMAGE}"
}

# =============================================
# Execute
# =============================================
case "${DEPLOY_TARGET}" in
  all)
    deploy_backend
    deploy_frontend
    ;;
  backend)
    deploy_backend
    ;;
  frontend)
    deploy_frontend
    ;;
  *)
    error "Usage: $0 [all|backend|frontend]"
    ;;
esac

# =============================================
# Wait for stability
# =============================================
log "Waiting for services to stabilize..."

if [[ "${DEPLOY_TARGET}" == "all" || "${DEPLOY_TARGET}" == "backend" ]]; then
  aws ecs wait services-stable \
    --cluster "${CLUSTER}" \
    --services "${PROJECT_NAME}-backend-${ENVIRONMENT}" \
    --region "${AWS_REGION}" && ok "Backend service stable" || echo -e "${YELLOW}[WARN] Backend still stabilizing${NC}"
fi

if [[ "${DEPLOY_TARGET}" == "all" || "${DEPLOY_TARGET}" == "frontend" ]]; then
  aws ecs wait services-stable \
    --cluster "${CLUSTER}" \
    --services "${PROJECT_NAME}-frontend-${ENVIRONMENT}" \
    --region "${AWS_REGION}" && ok "Frontend service stable" || echo -e "${YELLOW}[WARN] Frontend still stabilizing${NC}"
fi

echo ""
echo -e "${GREEN}🚀 Deployment complete!${NC}"
