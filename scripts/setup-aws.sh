#!/usr/bin/env bash
# ============================================
# GoodDeeds — Initial AWS Setup Script
# Creates ECR repos + deploys CloudFormation
# ============================================
set -euo pipefail

# =============================================
# CONFIG — Modify these for your environment
# =============================================
AWS_REGION="${AWS_REGION:-us-east-1}"
PROJECT_NAME="${PROJECT_NAME:-gooddeeds}"
ENVIRONMENT="${ENVIRONMENT:-production}"
STACK_NAME="${PROJECT_NAME}-${ENVIRONMENT}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()   { echo -e "${BLUE}[INFO]${NC}  $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# =============================================
# PRE-FLIGHT CHECKS
# =============================================
log "Running pre-flight checks..."

command -v aws >/dev/null 2>&1 || error "AWS CLI not found. Install: https://aws.amazon.com/cli/"
command -v docker >/dev/null 2>&1 || error "Docker not found. Install: https://docs.docker.com/get-docker/"

AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text 2>/dev/null) \
  || error "AWS credentials not configured. Run: aws configure"

ok "AWS Account: ${AWS_ACCOUNT_ID}"
ok "Region: ${AWS_REGION}"
ok "Environment: ${ENVIRONMENT}"

# =============================================
# COLLECT REQUIRED PARAMETERS
# =============================================
echo ""
log "Please provide the following configuration:"
echo ""

if [ -z "${MONGODB_URI:-}" ]; then
  read -rp "MongoDB Atlas URI: " MONGODB_URI
fi

if [ -z "${JWT_SECRET:-}" ]; then
  JWT_SECRET=$(openssl rand -hex 32)
  warn "Generated JWT_SECRET: ${JWT_SECRET:0:8}... (save this!)"
fi

DOMAIN_NAME="${DOMAIN_NAME:-}"
CERTIFICATE_ARN="${CERTIFICATE_ARN:-}"

read -rp "Custom domain (leave blank to skip): " DOMAIN_NAME_INPUT
DOMAIN_NAME="${DOMAIN_NAME_INPUT:-${DOMAIN_NAME}}"

if [ -n "${DOMAIN_NAME}" ]; then
  read -rp "ACM Certificate ARN (leave blank to skip HTTPS): " CERT_INPUT
  CERTIFICATE_ARN="${CERT_INPUT:-${CERTIFICATE_ARN}}"
fi

# =============================================
# BUILD & PUSH DOCKER IMAGES
# =============================================
echo ""
log "Building and pushing Docker images to ECR..."

ECR_BACKEND="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-backend"
ECR_FRONTEND="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-frontend"

# Login to ECR
aws ecr get-login-password --region "${AWS_REGION}" | \
  docker login --username AWS --password-stdin "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

# Create ECR repos if they don't exist
for repo in "${PROJECT_NAME}-backend" "${PROJECT_NAME}-frontend"; do
  aws ecr describe-repositories --repository-names "${repo}" --region "${AWS_REGION}" 2>/dev/null || \
    aws ecr create-repository --repository-name "${repo}" --region "${AWS_REGION}" \
      --image-scanning-configuration scanOnPush=true
done

ok "ECR repositories ready"

# Build backend
log "Building backend image..."
docker build -f backend/Dockerfile -t "${ECR_BACKEND}:latest" backend/
docker push "${ECR_BACKEND}:latest"
ok "Backend image pushed"

# Build frontend
log "Building frontend image..."
API_URL="${DOMAIN_NAME:+https://${DOMAIN_NAME}/api}"
API_URL="${API_URL:-/api}"
docker build -f frontend/Dockerfile \
  --build-arg VITE_API_URL="${API_URL}" \
  -t "${ECR_FRONTEND}:latest" frontend/
docker push "${ECR_FRONTEND}:latest"
ok "Frontend image pushed"

# =============================================
# DEPLOY CLOUDFORMATION STACK
# =============================================
echo ""
log "Deploying CloudFormation stack: ${STACK_NAME}..."

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_PATH="${SCRIPT_DIR}/../infra/aws/cloudformation/main-stack.yml"

if [ ! -f "${TEMPLATE_PATH}" ]; then
  TEMPLATE_PATH="./infra/aws/cloudformation/main-stack.yml"
fi

aws cloudformation deploy \
  --template-file "${TEMPLATE_PATH}" \
  --stack-name "${STACK_NAME}" \
  --region "${AWS_REGION}" \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    Environment="${ENVIRONMENT}" \
    ProjectName="${PROJECT_NAME}" \
    BackendImage="${ECR_BACKEND}:latest" \
    FrontendImage="${ECR_FRONTEND}:latest" \
    MongoDbUri="${MONGODB_URI}" \
    JwtSecret="${JWT_SECRET}" \
    DomainName="${DOMAIN_NAME}" \
    CertificateArn="${CERTIFICATE_ARN}" \
  --tags \
    project="${PROJECT_NAME}" \
    environment="${ENVIRONMENT}" \
    managed-by=cloudformation

ok "CloudFormation stack deployed successfully!"

# =============================================
# OUTPUT RESULTS
# =============================================
echo ""
echo "==========================================="
echo -e "${GREEN}🎉 GoodDeeds deployed successfully!${NC}"
echo "==========================================="
echo ""

ALB_DNS=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='ALBDnsName'].OutputValue" \
  --output text --region "${AWS_REGION}")

APP_URL=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='ALBUrl'].OutputValue" \
  --output text --region "${AWS_REGION}")

DASHBOARD_URL=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='DashboardUrl'].OutputValue" \
  --output text --region "${AWS_REGION}")

echo -e "  ${BLUE}App URL:${NC}          ${APP_URL}"
echo -e "  ${BLUE}ALB DNS:${NC}          ${ALB_DNS}"
echo -e "  ${BLUE}Dashboard:${NC}        ${DASHBOARD_URL}"
echo -e "  ${BLUE}API Health:${NC}       ${APP_URL}/api/health"
echo ""
echo -e "  ${YELLOW}GitHub Secrets to set:${NC}"
echo "    AWS_DEPLOY_ROLE_ARN  = (your OIDC deploy role ARN)"
echo "    ALB_DNS_NAME         = ${ALB_DNS}"
echo ""

if [ -n "${DOMAIN_NAME}" ]; then
  echo -e "  ${YELLOW}DNS Setup:${NC}"
  echo "    Create a CNAME record:"
  echo "    ${DOMAIN_NAME} → ${ALB_DNS}"
  echo ""
fi
