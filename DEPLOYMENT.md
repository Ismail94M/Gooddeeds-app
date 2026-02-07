# 🚀 GoodDeeds — AWS Deployment Guide

Production-grade deployment of GoodDeeds on **AWS ECS Fargate** with ALB, auto-scaling, CI/CD, and monitoring.

---

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Quick Start (Automated)](#quick-start-automated)
- [Step-by-Step Manual Setup](#step-by-step-manual-setup)
- [CI/CD with GitHub Actions](#cicd-with-github-actions)
- [Monitoring & Observability](#monitoring--observability)
- [Custom Domain & SSL](#custom-domain--ssl)
- [Scaling Configuration](#scaling-configuration)
- [Security Best Practices](#security-best-practices)
- [Cost Estimation](#cost-estimation)
- [Troubleshooting](#troubleshooting)
- [Teardown](#teardown)

---

## 🏗 Architecture Overview

```
                    ┌──────────────┐
                    │   Route 53   │  (optional custom domain)
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │     ACM      │  (SSL/TLS certificate)
                    └──────┬───────┘
                           │
              ┌────────────▼─────────────┐
              │  Application Load Balancer│
              │   (Public Subnets, 2 AZs)│
              └────┬─────────────────┬───┘
                   │                 │
            /api/* │                 │ /* (default)
                   │                 │
         ┌─────────▼───────┐  ┌─────▼─────────────┐
         │  Backend Service │  │ Frontend Service   │
         │  (ECS Fargate)   │  │ (ECS Fargate)      │
         │  Node.js:5000    │  │ Nginx:80            │
         │  2-10 tasks      │  │ 2-8 tasks           │
         │  Private Subnet  │  │ Private Subnet      │
         └────────┬─────────┘  └────────────────────┘
                  │
         ┌────────▼────────┐
         │  MongoDB Atlas   │
         │  (External)      │
         └─────────────────┘
```

**Key components:**

- **VPC** with public + private subnets across 2 AZs
- **ALB** with path-based routing (`/api/*` → backend, `/*` → frontend)
- **ECS Fargate** tasks in private subnets (no public IPs)
- **NAT Gateway** for outbound internet access from private subnets
- **Auto-scaling** on CPU, memory, and request count
- **CloudWatch** dashboards, alarms, and log groups
- **ECR** with image scanning and lifecycle policies

---

## ✅ Prerequisites

| Tool    | Version | Install                                        |
| ------- | ------- | ---------------------------------------------- |
| AWS CLI | v2+     | [Install](https://aws.amazon.com/cli/)         |
| Docker  | 20+     | [Install](https://docs.docker.com/get-docker/) |
| Git     | 2+      | [Install](https://git-scm.com/)                |
| Node.js | 20+     | [Install](https://nodejs.org/)                 |

**AWS Account Setup:**

1. An active AWS account with admin permissions
2. AWS CLI configured: `aws configure`
3. A MongoDB Atlas cluster (free tier works for dev): [mongodb.com/atlas](https://mongodb.com/atlas)

---

## ⚡ Quick Start (Automated)

The fastest way to deploy — one script handles everything:

```bash
# Clone the repository
git clone <your-repo-url> gooddeeds
cd gooddeeds

# Set required environment variables
export AWS_REGION=us-east-1
export MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/gooddeeds"

# Run the setup script
chmod +x scripts/setup-aws.sh
./scripts/setup-aws.sh
```

The script will:

1. ✅ Verify AWS CLI and Docker are installed
2. ✅ Generate a secure JWT secret
3. ✅ Create ECR repositories
4. ✅ Build and push Docker images
5. ✅ Deploy CloudFormation stack (VPC, ECS, ALB, scaling, monitoring)
6. ✅ Print the application URL

---

## 📖 Step-by-Step Manual Setup

### Step 1: Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free M0 cluster (or M10+ for production)
3. Create a database user with read/write access
4. Add `0.0.0.0/0` to IP whitelist (ECS tasks use NAT gateway IPs)
5. Copy the connection string

### Step 2: Create ECR Repositories

```bash
aws ecr create-repository \
  --repository-name gooddeeds-backend \
  --image-scanning-configuration scanOnPush=true \
  --region us-east-1

aws ecr create-repository \
  --repository-name gooddeeds-frontend \
  --image-scanning-configuration scanOnPush=true \
  --region us-east-1
```

### Step 3: Build and Push Docker Images

```bash
# Get your account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
AWS_REGION=us-east-1

# Login to ECR
aws ecr get-login-password --region $AWS_REGION | \
  docker login --username AWS --password-stdin \
  ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com

# Build and push backend
docker build -f backend/Dockerfile \
  -t ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/gooddeeds-backend:latest \
  backend/
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/gooddeeds-backend:latest

# Build and push frontend
docker build -f frontend/Dockerfile \
  --build-arg VITE_API_URL=/api \
  -t ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/gooddeeds-frontend:latest \
  frontend/
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/gooddeeds-frontend:latest
```

### Step 4: Deploy CloudFormation Stack

```bash
aws cloudformation deploy \
  --template-file infra/aws/cloudformation/main-stack.yml \
  --stack-name gooddeeds-production \
  --region us-east-1 \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    Environment=production \
    BackendImage=${AWS_ACCOUNT_ID}.dkr.ecr.us-east-1.amazonaws.com/gooddeeds-backend:latest \
    FrontendImage=${AWS_ACCOUNT_ID}.dkr.ecr.us-east-1.amazonaws.com/gooddeeds-frontend:latest \
    MongoDbUri="mongodb+srv://user:pass@cluster.mongodb.net/gooddeeds" \
    JwtSecret="$(openssl rand -hex 32)"
```

### Step 5: Verify Deployment

```bash
# Get the ALB URL
ALB_DNS=$(aws cloudformation describe-stacks \
  --stack-name gooddeeds-production \
  --query "Stacks[0].Outputs[?OutputKey=='ALBDnsName'].OutputValue" \
  --output text)

# Test the API
curl http://${ALB_DNS}/api/health

# Open the app
echo "App URL: http://${ALB_DNS}"
```

---

## 🔄 CI/CD with GitHub Actions

### Setup GitHub OIDC for AWS

1. **Create an OIDC identity provider in AWS IAM:**

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
```

2. **Create an IAM role for GitHub Actions:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:YOUR_ORG/YOUR_REPO:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

3. **Attach these policies to the role:**
   - `AmazonEC2ContainerRegistryPowerUser`
   - `AmazonECS_FullAccess` (or scoped-down custom policy)

### Configure GitHub Secrets

| Secret                | Description           | Example                                              |
| --------------------- | --------------------- | ---------------------------------------------------- |
| `AWS_DEPLOY_ROLE_ARN` | IAM role ARN for OIDC | `arn:aws:iam::123456:role/github-deploy`             |
| `ALB_DNS_NAME`        | ALB DNS name          | `gooddeeds-alb-prod-123.us-east-1.elb.amazonaws.com` |

### Deployment Flow

```
Push to main → Tests → Build Images → Push to ECR → Update ECS Tasks → Rolling Deploy
```

Every push to `main` triggers:

1. **Test job**: Backend tests + frontend TypeScript check + build
2. **Build job**: Multi-stage Docker builds → push to ECR
3. **Deploy job**: Update ECS task definitions → rolling update → wait for stability

---

## 📊 Monitoring & Observability

### CloudWatch Dashboard

A pre-configured dashboard is created automatically:

```bash
# Get dashboard URL
aws cloudformation describe-stacks \
  --stack-name gooddeeds-production \
  --query "Stacks[0].Outputs[?OutputKey=='DashboardUrl'].OutputValue" \
  --output text
```

**Dashboard widgets:**
| Widget | Metrics |
|--------|---------|
| Backend CPU & Memory | Average utilization % |
| Frontend CPU & Memory | Average utilization % |
| ALB Request Count | Total requests over time |
| ALB Response Codes | 2xx, 4xx, 5xx breakdown |
| Running Task Count | Backend auto-scale visual |
| Target Response Time | Average + p99 latency |
| Healthy/Unhealthy Targets | Health status per service |

### CloudWatch Alarms

| Alarm                   | Threshold     | Evaluates        |
| ----------------------- | ------------- | ---------------- |
| Backend High CPU        | > 85% avg     | 2 × 5min periods |
| Backend High Memory     | > 85% avg     | 2 × 5min periods |
| ALB 5xx Errors          | > 10 per 5min | 1 period         |
| Backend Unhealthy Hosts | ≥ 1           | 3 × 1min periods |

### View Logs

```bash
# Backend logs (last 30 minutes)
aws logs tail /ecs/gooddeeds-backend-production --since 30m --follow

# Frontend logs
aws logs tail /ecs/gooddeeds-frontend-production --since 30m --follow

# Search for errors
aws logs filter-log-events \
  --log-group-name /ecs/gooddeeds-backend-production \
  --filter-pattern "ERROR" \
  --start-time $(date -d '1 hour ago' +%s000)
```

### ECS Exec (SSH into containers)

```bash
aws ecs execute-command \
  --cluster gooddeeds-cluster-production \
  --task <TASK_ID> \
  --container backend \
  --interactive \
  --command "/bin/sh"
```

---

## 🌐 Custom Domain & SSL

### Option 1: Using AWS Certificate Manager (ACM)

1. **Request a certificate:**

```bash
aws acm request-certificate \
  --domain-name gooddeeds.example.com \
  --validation-method DNS \
  --region us-east-1
```

2. **Validate via DNS** (add the CNAME record ACM shows)

3. **Update the stack:**

```bash
aws cloudformation update-stack \
  --stack-name gooddeeds-production \
  --use-previous-template \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameters \
    ParameterKey=DomainName,ParameterValue=gooddeeds.example.com \
    ParameterKey=CertificateArn,ParameterValue=arn:aws:acm:us-east-1:123456:certificate/abc-123
```

4. **Point your domain** to the ALB:

```
gooddeeds.example.com → CNAME → gooddeeds-alb-prod-xxx.us-east-1.elb.amazonaws.com
```

### Option 2: Using Cloudflare

1. Add a CNAME record pointing to the ALB DNS
2. Set SSL mode to "Full" in Cloudflare
3. Keep the CloudFormation without ACM (Cloudflare handles SSL)

---

## ⚖️ Scaling Configuration

### Current Defaults

| Service  | Min | Max | Scale-up Trigger                             |
| -------- | --- | --- | -------------------------------------------- |
| Backend  | 2   | 10  | CPU > 70%, Memory > 75%, or > 500 req/target |
| Frontend | 2   | 8   | CPU > 70%                                    |

### Adjust Scaling

```bash
# Change backend min/max
aws cloudformation update-stack \
  --stack-name gooddeeds-production \
  --use-previous-template \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameters \
    ParameterKey=BackendMinCount,ParameterValue=3 \
    ParameterKey=BackendMaxCount,ParameterValue=20
```

### Scaling Policies

- **CPU Target Tracking**: Maintains average CPU at 70%
- **Memory Target Tracking**: Maintains average memory at 75%
- **Request Count**: Scales at 500 requests per target per 5min
- **Scale-out cooldown**: 60 seconds (fast response)
- **Scale-in cooldown**: 300 seconds (prevent flapping)

---

## 🔒 Security Best Practices

### Implemented

- ✅ **Private subnets** for ECS tasks (no public IPs)
- ✅ **Security groups** with least-privilege (ALB→Backend:5000, ALB→Frontend:80)
- ✅ **NAT Gateway** for controlled outbound access
- ✅ **ECR image scanning** on push
- ✅ **HTTPS** redirect (when certificate configured)
- ✅ **TLS 1.3** SSL policy on ALB
- ✅ **Deployment circuit breaker** with automatic rollback
- ✅ **Container health checks** at task and ALB level
- ✅ **Non-root container users** in Dockerfiles
- ✅ **Drop invalid headers** on ALB
- ✅ **OIDC authentication** for GitHub Actions (no stored keys)

### Recommended Additional Steps

1. **Secrets Manager** — Store MongoDB URI and JWT secret:

```bash
aws secretsmanager create-secret \
  --name gooddeeds/production/mongodb-uri \
  --secret-string "mongodb+srv://..."
```

2. **WAF** — Attach AWS WAF to the ALB for rate limiting and bot protection

3. **VPC Flow Logs** — Enable for network monitoring:

```bash
aws ec2 create-flow-logs \
  --resource-type VPC \
  --resource-ids vpc-xxxxx \
  --traffic-type ALL \
  --log-destination-type cloud-watch-logs \
  --log-group-name /vpc/gooddeeds-flow-logs
```

4. **GuardDuty** — Enable for threat detection

---

## 💰 Cost Estimation

### Minimum Production (2 tasks each)

| Resource                                  | Monthly Cost (est.) |
| ----------------------------------------- | ------------------- |
| ECS Fargate (4 tasks × 0.25 vCPU, 0.5 GB) | ~$29                |
| ALB                                       | ~$22                |
| NAT Gateway                               | ~$35 + data         |
| CloudWatch (logs + metrics)               | ~$5                 |
| ECR (image storage)                       | ~$1                 |
| MongoDB Atlas (M0 free / M10 ~$57)        | $0 – $57            |
| **Total**                                 | **~$92 – $149/mo**  |

### Cost Optimization Tips

- Use **Fargate Spot** for non-critical workloads (up to 70% savings)
- Use **M0 free tier** on MongoDB Atlas for development
- Reduce NAT Gateway costs with **VPC endpoints** for ECR/CloudWatch
- Set CloudWatch log **retention to 7 days** for staging

---

## 🔧 Troubleshooting

### Service won't start

```bash
# Check service events
aws ecs describe-services \
  --cluster gooddeeds-cluster-production \
  --services gooddeeds-backend-production \
  --query "services[0].events[:5]"

# Check stopped tasks
aws ecs list-tasks \
  --cluster gooddeeds-cluster-production \
  --desired-status STOPPED | head

# View task stop reason
aws ecs describe-tasks \
  --cluster gooddeeds-cluster-production \
  --tasks <TASK_ARN> \
  --query "tasks[0].stoppedReason"
```

### Health check failing

```bash
# Test locally first
docker run -p 5000:5000 \
  -e MONGODB_URI="..." \
  -e JWT_SECRET="test" \
  gooddeeds-backend:latest

curl http://localhost:5000/api/health
```

### Image push fails

```bash
# Re-authenticate
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  $(aws sts get-caller-identity --query Account --output text).dkr.ecr.us-east-1.amazonaws.com
```

### CloudFormation rollback

```bash
# Check stack events for the error
aws cloudformation describe-stack-events \
  --stack-name gooddeeds-production \
  --query "StackEvents[?ResourceStatus=='CREATE_FAILED' || ResourceStatus=='UPDATE_FAILED']"
```

---

## 🗑️ Teardown

**Remove all AWS resources:**

```bash
chmod +x scripts/teardown.sh
./scripts/teardown.sh
```

Or manually:

```bash
# Scale down services
aws ecs update-service --cluster gooddeeds-cluster-production \
  --service gooddeeds-backend-production --desired-count 0
aws ecs update-service --cluster gooddeeds-cluster-production \
  --service gooddeeds-frontend-production --desired-count 0

# Delete stack (handles VPC, ALB, ECS, IAM, logs, etc.)
aws cloudformation delete-stack --stack-name gooddeeds-production

# Clean ECR (must be empty before stack delete)
aws ecr batch-delete-image --repository-name gooddeeds-backend \
  --image-ids "$(aws ecr list-images --repository-name gooddeeds-backend --query 'imageIds' --output json)"
aws ecr batch-delete-image --repository-name gooddeeds-frontend \
  --image-ids "$(aws ecr list-images --repository-name gooddeeds-frontend --query 'imageIds' --output json)"
```

---

## 📁 File Structure

```
infra/
└── aws/
    └── cloudformation/
        └── main-stack.yml          # Complete CloudFormation template
scripts/
├── setup-aws.sh                    # One-click initial deployment
├── deploy.sh                       # Quick re-deploy script
└── teardown.sh                     # Clean removal of all resources
.github/
└── workflows/
    └── deploy.yml                  # CI/CD pipeline
docker-compose.yml                  # Local development
docker-compose.prod.yml             # Production compose (reference)
```
