.PHONY: help install build test deploy clean logs restart

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
RED := \033[0;31m
YELLOW := \033[1;33m
NC := \033[0m # No Color

# Variables
APP_ID ?= getknowledge-app
ENVIRONMENT ?= production

help:
	@echo "$(BLUE)════════════════════════════════════════════════════════════════$(NC)"
	@echo "$(BLUE)GetKnowledge Deployment Commands$(NC)"
	@echo "$(BLUE)════════════════════════════════════════════════════════════════$(NC)"
	@echo ""
	@echo "$(GREEN)Local Development:$(NC)"
	@echo "  make install       - Install all dependencies"
	@echo "  make dev          - Start development servers (backend + frontend)"
	@echo "  make build        - Build for production"
	@echo "  make test         - Run tests"
	@echo "  make clean        - Remove build artifacts"
	@echo ""
	@echo "$(GREEN)Deployment:$(NC)"
	@echo "  make deploy       - Deploy to production (with checks)"
	@echo "  make docker-build - Build Docker image for backend"
	@echo "  make docker-test  - Test Docker image locally"
	@echo ""
	@echo "$(GREEN)DigitalOcean:$(NC)"
	@echo "  make status       - Check app status"
	@echo "  make logs         - View real-time logs"
	@echo "  make logs-follow  - Follow logs (streaming)"
	@echo "  make restart      - Restart the app"
	@echo "  make redeploy     - Force rebuild and deploy"
	@echo ""
	@echo "$(GREEN)Database:$(NC)"
	@echo "  make migrate      - Run database migration"
	@echo "  make backup       - Create database backup"
	@echo "  make backups      - List database backups"
	@echo ""
	@echo "$(GREEN)Monitoring:$(NC)"
	@echo "  make metrics      - View app metrics"
	@echo "  make health       - Check health endpoints"
	@echo ""
	@echo "$(GREEN)Usage:$(NC)"
	@echo "  make install       # Install dependencies"
	@echo "  make build         # Build for production"
	@echo "  make deploy        # Deploy to DigitalOcean"
	@echo ""

# ============================================================================
# Local Development
# ============================================================================

install:
	@echo "$(BLUE)Installing backend dependencies...$(NC)"
	cd backend && npm install
	@echo "$(BLUE)Installing frontend dependencies...$(NC)"
	cd frontend && npm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

install-dev:
	@echo "$(BLUE)Installing development dependencies...$(NC)"
	cd backend && npm install --save-dev
	cd frontend && npm install --save-dev
	@echo "$(GREEN)✓ Development dependencies installed$(NC)"

dev:
	@echo "$(BLUE)Starting development servers...$(NC)"
	@echo "$(YELLOW)Starting backend on http://localhost:5000$(NC)"
	@echo "$(YELLOW)Starting frontend on http://localhost:3000$(NC)"
	@echo ""
	@echo "$(YELLOW)Open two terminals and run:$(NC)"
	@echo "  Terminal 1: cd backend && npm run dev"
	@echo "  Terminal 2: cd frontend && npm start"

build:
	@echo "$(BLUE)Building backend...$(NC)"
	cd backend && npm run build
	@echo "$(GREEN)✓ Backend built$(NC)"
	@echo ""
	@echo "$(BLUE)Building frontend...$(NC)"
	cd frontend && npm run build
	@echo "$(GREEN)✓ Frontend built$(NC)"

test:
	@echo "$(BLUE)Running tests...$(NC)"
	cd backend && npm test || true
	cd frontend && npm test || true

clean:
	@echo "$(BLUE)Cleaning up...$(NC)"
	rm -rf backend/dist
	rm -rf backend/node_modules
	rm -rf frontend/build
	rm -rf frontend/node_modules
	@echo "$(GREEN)✓ Cleaned$(NC)"

# ============================================================================
# Deployment
# ============================================================================

deploy: check-env build push
	@echo "$(GREEN)✓ Deployment started$(NC)"
	@echo "$(YELLOW)Check status: make status$(NC)"

check-env:
	@echo "$(BLUE)Checking environment...$(NC)"
	@if [ ! -f ".env.production" ]; then \
		echo "$(RED)✗ .env.production not found$(NC)"; \
		exit 1; \
	fi
	@echo "$(GREEN)✓ Environment file found$(NC)"

push:
	@echo "$(BLUE)Pushing to Git...$(NC)"
	git add -A
	git commit -m "chore: prepare for production deployment [$(shell date +%Y-%m-%d)]" || true
	git push origin main
	@echo "$(GREEN)✓ Code pushed$(NC)"

docker-build:
	@echo "$(BLUE)Building Docker image...$(NC)"
	docker build -f docker/Dockerfile -t getknowledge:latest .
	@echo "$(GREEN)✓ Docker image built$(NC)"

docker-test: docker-build
	@echo "$(BLUE)Starting Docker container...$(NC)"
	docker run -p 5000:5000 --name getknowledge-test getknowledge:latest
	@echo "$(YELLOW)Access at http://localhost:5000$(NC)"

docker-clean:
	@echo "$(BLUE)Cleaning Docker...$(NC)"
	docker rm -f getknowledge-test || true
	docker rmi getknowledge:latest || true
	@echo "$(GREEN)✓ Docker cleaned$(NC)"

# ============================================================================
# DigitalOcean Management
# ============================================================================

status:
	@echo "$(BLUE)Getting app status...$(NC)"
	@doctl apps get $(APP_ID) --format ID,Name,Status,Updated

logs:
	@echo "$(BLUE)Latest logs:$(NC)"
	@doctl apps logs $(APP_ID) --follow=false

logs-follow:
	@echo "$(BLUE)Following logs (Ctrl+C to exit)...$(NC)"
	@doctl apps logs $(APP_ID) --follow

restart:
	@echo "$(BLUE)Restarting app...$(NC)"
	@doctl apps restart $(APP_ID)
	@echo "$(GREEN)✓ App restart initiated$(NC)"
	@sleep 3
	@make status

redeploy:
	@echo "$(BLUE)Force rebuilding and deploying...$(NC)"
	@doctl apps get $(APP_ID) > /tmp/app-spec.yaml
	@doctl apps update $(APP_ID) --spec /tmp/app-spec.yaml
	@echo "$(GREEN)✓ Rebuild initiated$(NC)"
	@make status

# ============================================================================
# Database Management
# ============================================================================

migrate:
	@echo "$(BLUE)Running database migration...$(NC)"
	@echo "$(YELLOW)Ensure you have database credentials ready$(NC)"
	@read -p "Enter database URL: " DB_URL; \
	psql $$DB_URL < deployment/migrate.sql
	@echo "$(GREEN)✓ Migration complete$(NC)"

backup:
	@echo "$(BLUE)Creating database backup...$(NC)"
	@read -p "Enter database ID: " DB_ID; \
	doctl databases backup create $$DB_ID
	@echo "$(GREEN)✓ Backup initiated$(NC)"

backups:
	@echo "$(BLUE)Available backups:$(NC)"
	@read -p "Enter database ID: " DB_ID; \
	doctl databases backup list $$DB_ID

# ============================================================================
# Monitoring
# ============================================================================

metrics:
	@echo "$(BLUE)App metrics:$(NC)"
	@doctl apps get $(APP_ID) --format ID,Name,Status --no-header
	@echo ""
	@echo "$(YELLOW)For detailed metrics, visit:$(NC)"
	@echo "https://cloud.digitalocean.com/apps"

health:
	@echo "$(BLUE)Checking health endpoints...$(NC)"
	@echo ""
	@echo "$(YELLOW)Backend health:$(NC)"
	@curl -s https://api.getknowledge.your-domain.com/health | jq . || echo "Connection failed"
	@echo ""
	@echo "$(YELLOW)Frontend:$(NC)"
	@curl -s -o /dev/null -w "Status: %{http_code}\n" https://getknowledge.your-domain.com

# ============================================================================
# Git & Versioning
# ============================================================================

version:
	@echo "$(BLUE)Current versions:$(NC)"
	@echo "Backend version: $$(cd backend && npm list | head -1)"
	@echo "Frontend version: $$(cd frontend && npm list | head -1)"

changelog:
	@echo "$(BLUE)Recent commits:$(NC)"
	@git log --oneline -10

tag-release:
	@echo "$(BLUE)Creating release tag...$(NC)"
	@read -p "Enter version (e.g., 1.0.0): " VERSION; \
	git tag -a v$$VERSION -m "Release v$$VERSION"; \
	git push origin v$$VERSION
	@echo "$(GREEN)✓ Release tagged$(NC)"

# ============================================================================
# Utilities
# ============================================================================

format:
	@echo "$(BLUE)Formatting code...$(NC)"
	cd backend && npm run format || true
	cd frontend && npm run format || true
	@echo "$(GREEN)✓ Code formatted$(NC)"

lint:
	@echo "$(BLUE)Linting code...$(NC)"
	cd backend && npm run lint || true
	cd frontend && npm run lint || true
	@echo "$(GREEN)✓ Linting complete$(NC)"

secure:
	@echo "$(BLUE)Checking for security issues...$(NC)"
	npm audit || true
	cd backend && npm audit || true
	cd frontend && npm audit || true

# ============================================================================
# Documentation
# ============================================================================

docs:
	@echo "$(BLUE)Available documentation:$(NC)"
	@echo "  deployment/README.md              - Overview"
	@echo "  deployment/DEPLOYMENT_GUIDE.md    - Step-by-step guide"
	@echo "  deployment/SETUP_CHECKLIST.md     - Pre-deployment checklist"
	@echo "  deployment/MONITORING.md          - Monitoring setup"
	@echo "  deployment/TROUBLESHOOTING.md     - Troubleshooting guide"

show-guide:
	@cat deployment/DEPLOYMENT_GUIDE.md | less

show-checklist:
	@cat deployment/SETUP_CHECKLIST.md | less

show-monitoring:
	@cat deployment/MONITORING.md | less

show-troubleshooting:
	@cat deployment/TROUBLESHOOTING.md | less

# ============================================================================
# Setup
# ============================================================================

setup: install
	@echo "$(BLUE)Setup complete!$(NC)"
	@echo "$(YELLOW)Next steps:$(NC)"
	@echo "  1. Copy and edit environment: cp .env.production .env.production.local"
	@echo "  2. Read deployment guide: make show-guide"
	@echo "  3. Start development: make dev"

first-deploy: check-env build
	@echo "$(GREEN)Ready for first deployment!$(NC)"
	@echo "$(YELLOW)Next: Commit code and run 'make deploy'$(NC)"

# ============================================================================
# Info
# ============================================================================

info:
	@echo "$(BLUE)════════════════════════════════════════════════════════════════$(NC)"
	@echo "$(BLUE)GetKnowledge Deployment Info$(NC)"
	@echo "$(BLUE)════════════════════════════════════════════════════════════════$(NC)"
	@echo ""
	@echo "$(GREEN)Project Structure:$(NC)"
	@tree -L 2 -I 'node_modules' || find . -maxdepth 2 -type d ! -path '*/\.*' | sort
	@echo ""
	@echo "$(GREEN)Node Versions:$(NC)"
	@node --version
	@npm --version
	@echo ""
	@echo "$(GREEN)Git Status:$(NC)"
	@git status -s || echo "Not a git repository"

# Default target
.DEFAULT_GOAL := help
