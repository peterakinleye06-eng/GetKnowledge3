#!/bin/bash

################################################################################
# GetKnowledge Production Deployment Script
# 
# This script automates the deployment process to DigitalOcean App Platform
# Usage: ./scripts/deploy.sh [options]
################################################################################

set -e  # Exit on error

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'  # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" &>/dev/null && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
ENVIRONMENT="${1:-production}"
VERBOSE="${VERBOSE:-false}"

################################################################################
# Helper Functions
################################################################################

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo ""
    echo "════════════════════════════════════════════════════════════════"
    echo "  $1"
    echo "════════════════════════════════════════════════════════════════"
}

print_section() {
    echo ""
    echo -e "${BLUE}═══ $1 ═══${NC}"
}

require_command() {
    if ! command -v "$1" &>/dev/null; then
        log_error "Command '$1' not found. Please install it first."
        exit 1
    fi
}

confirm() {
    local prompt="$1"
    local response
    read -r -p "$(echo -e ${YELLOW}${prompt}${NC}) (y/n) " response
    [[ "$response" =~ ^[Yy]$ ]]
}

################################################################################
# Validation Functions
################################################################################

check_prerequisites() {
    print_section "Checking Prerequisites"
    
    # Check required commands
    require_command "node"
    require_command "npm"
    require_command "git"
    require_command "doctl"
    
    log_success "Node.js $(node --version)"
    log_success "npm $(npm --version)"
    log_success "Git $(git --version | cut -d' ' -f3)"
    
    # Check if doctl is authenticated
    if ! doctl auth list &>/dev/null; then
        log_error "doctl not authenticated. Run: doctl auth init"
        exit 1
    fi
    log_success "doctl authenticated"
}

check_git_status() {
    print_section "Checking Git Status"
    
    if [[ -n $(git status -s) ]]; then
        log_warning "Working directory has uncommitted changes:"
        git status -s
        
        if ! confirm "Continue with uncommitted changes?"; then
            log_error "Deployment cancelled"
            exit 1
        fi
    else
        log_success "Working directory clean"
    fi
    
    # Check current branch
    CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
    log_info "Current branch: $CURRENT_BRANCH"
}

check_environment_files() {
    print_section "Checking Environment Files"
    
    # Check if .env.production exists
    if [[ ! -f "$PROJECT_ROOT/.env.production" ]]; then
        log_error ".env.production not found"
        log_info "Copy the template: cp .env.production.template .env.production"
        exit 1
    fi
    log_success ".env.production found"
    
    # Check if app.yaml exists
    if [[ ! -f "$PROJECT_ROOT/app.yaml" ]]; then
        log_error "app.yaml not found"
        exit 1
    fi
    log_success "app.yaml found"
    
    # Check for required environment variables
    check_env_var "NODE_ENV" ".env.production"
    check_env_var "JWT_SECRET" ".env.production"
    check_env_var "DB_HOST" ".env.production"
}

check_env_var() {
    local var_name=$1
    local file=$2
    
    if ! grep -q "^$var_name=" "$PROJECT_ROOT/$file" 2>/dev/null; then
        log_warning "Environment variable not found: $var_name"
    else
        log_success "$var_name is configured"
    fi
}

check_build() {
    print_section "Checking Build"
    
    # Build backend
    log_info "Building backend..."
    cd "$PROJECT_ROOT/backend"
    npm run build 2>&1 | tail -5
    log_success "Backend build successful"
    
    # Build frontend
    log_info "Building frontend..."
    cd "$PROJECT_ROOT/frontend"
    npm run build 2>&1 | tail -5
    log_success "Frontend build successful"
    
    cd "$PROJECT_ROOT"
}

check_docker() {
    print_section "Checking Docker Build (Optional)"
    
    if command -v "docker" &>/dev/null; then
        log_info "Testing Docker build..."
        docker build -f "$PROJECT_ROOT/docker/Dockerfile" -t getknowledge:test . > /dev/null 2>&1
        log_success "Docker build successful"
    else
        log_warning "Docker not installed (optional)"
    fi
}

################################################################################
# Deployment Functions
################################################################################

commit_changes() {
    print_section "Committing Changes"
    
    if [[ -n $(git status -s) ]]; then
        log_info "Committing deployment changes..."
        git add -A
        git commit -m "chore: prepare for production deployment [$(date +%Y-%m-%d)]"
        log_success "Changes committed"
    else
        log_info "No changes to commit"
    fi
}

push_to_git() {
    print_section "Pushing to Git"
    
    log_info "Pushing $CURRENT_BRANCH to origin..."
    git push origin "$CURRENT_BRANCH"
    log_success "Code pushed to Git"
}

verify_digitalocean_app() {
    print_section "Verifying DigitalOcean Configuration"
    
    # Extract app name from app.yaml
    APP_NAME=$(grep "^name:" "$PROJECT_ROOT/app.yaml" | awk '{print $2}')
    log_info "App name: $APP_NAME"
    
    # Check if app already exists
    if doctl apps list --format Name --no-header | grep -q "^$APP_NAME$"; then
        log_success "DigitalOcean app exists: $APP_NAME"
        
        # Get app ID
        APP_ID=$(doctl apps list --format ID,Name --no-header | grep "$APP_NAME" | awk '{print $1}')
        log_info "App ID: $APP_ID"
    else
        log_warning "DigitalOcean app not found. It will be created during deployment."
    fi
}

deploy_to_digitalocean() {
    print_section "Deploying to DigitalOcean"
    
    if [[ -z "$APP_ID" ]]; then
        log_info "Creating new DigitalOcean app..."
        doctl apps create --spec "$PROJECT_ROOT/app.yaml" --format ID --no-header > /tmp/app_id.txt
        APP_ID=$(cat /tmp/app_id.txt)
        log_success "App created with ID: $APP_ID"
    else
        log_info "Updating existing DigitalOcean app ($APP_ID)..."
        doctl apps spec set "$APP_ID" --spec "$PROJECT_ROOT/app.yaml" > /dev/null
        log_success "App configuration updated"
    fi
}

wait_for_deployment() {
    print_section "Waiting for Deployment"
    
    log_info "Deployment started. Checking status..."
    
    # Wait up to 15 minutes for deployment
    local max_attempts=90
    local attempt=0
    
    while [[ $attempt -lt $max_attempts ]]; do
        STATUS=$(doctl apps get "$APP_ID" --format Status --no-header)
        
        case "$STATUS" in
            "ACTIVE")
                log_success "Deployment successful! Status: $STATUS"
                return 0
                ;;
            "BUILDING"|"PENDING"|"DEPLOYING"|"IN_PROGRESS")
                echo -ne "\rDeployment in progress... ($((attempt * 10))s elapsed)"
                sleep 10
                ((attempt++))
                ;;
            *)
                log_warning "Deployment status: $STATUS"
                sleep 10
                ((attempt++))
                ;;
        esac
    done
    
    log_error "Deployment timeout after $((max_attempts * 10))s"
    exit 1
}

verify_deployment() {
    print_section "Verifying Deployment"
    
    # Get app details
    log_info "Fetching app details..."
    
    # Get app domain
    APP_DOMAIN=$(doctl apps get "$APP_ID" --format DefaultIngress --no-header)
    log_success "App accessible at: https://$APP_DOMAIN"
    
    # Wait a moment for services to start
    sleep 5
    
    # Test health endpoint
    log_info "Testing health endpoint..."
    if curl -s "https://$APP_DOMAIN/health" -o /dev/null -w "%{http_code}" | grep -q "200"; then
        log_success "Backend health check passed"
    else
        log_warning "Backend health check failed - service may still be starting"
    fi
    
    # Test frontend
    log_info "Testing frontend..."
    if curl -s "https://$APP_DOMAIN" -o /dev/null -w "%{http_code}" | grep -q "200"; then
        log_success "Frontend deployed successfully"
    else
        log_warning "Frontend check failed"
    fi
}

run_post_deployment_checks() {
    print_section "Post-Deployment Checks"
    
    log_info "Checking logs for errors..."
    doctl apps logs "$APP_ID" --type app --follow=false | tail -20
}

################################################################################
# Main Deployment Flow
################################################################################

main() {
    print_header "GetKnowledge Production Deployment"
    
    log_info "Environment: $ENVIRONMENT"
    log_info "Timestamp: $(date)"
    
    # Pre-deployment checks
    check_prerequisites
    check_git_status
    check_environment_files
    check_build
    check_docker
    
    # Confirmation
    echo ""
    echo -e "${YELLOW}Please review the deployment checklist before proceeding:${NC}"
    echo "  □ All environment variables are set correctly"
    echo "  □ Database migration has been run"
    echo "  □ Build completes without errors"
    echo "  □ Code is committed to Git"
    echo ""
    
    if ! confirm "Ready to deploy to DigitalOcean?"; then
        log_warning "Deployment cancelled by user"
        exit 0
    fi
    
    # Deployment steps
    commit_changes
    push_to_git
    verify_digitalocean_app
    deploy_to_digitalocean
    wait_for_deployment
    verify_deployment
    run_post_deployment_checks
    
    # Success message
    print_header "Deployment Complete!"
    
    echo ""
    echo -e "${GREEN}✓ Application deployed successfully!${NC}"
    echo ""
    echo "Next Steps:"
    echo "  1. Access the app at: https://$APP_DOMAIN"
    echo "  2. Login with admin credentials"
    echo "  3. Configure custom domain in DigitalOcean console"
    echo "  4. Setup monitoring and alerts"
    echo "  5. Review deployment/MONITORING.md for monitoring setup"
    echo ""
    echo "App ID: $APP_ID"
    echo "Logs: doctl apps logs $APP_ID --follow"
    echo ""
}

################################################################################
# Error Handling
################################################################################

cleanup() {
    if [[ $? -ne 0 ]]; then
        log_error "Deployment failed!"
        log_info "Check logs and troubleshoot using deployment/TROUBLESHOOTING.md"
    fi
}

trap cleanup EXIT

################################################################################
# Run Main Function
################################################################################

main "$@"
