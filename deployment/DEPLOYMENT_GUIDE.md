# GetKnowledge - DigitalOcean Deployment Guide

> Complete step-by-step guide to deploy the GetKnowledge admin dashboard to DigitalOcean

**Table of Contents**
- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [Step 1: DigitalOcean Account & Initial Setup](#step-1-digitalocean-account--initial-setup)
- [Step 2: Create Managed PostgreSQL Cluster](#step-2-create-managed-postgresql-cluster)
- [Step 3: Configure Environment Variables](#step-3-configure-environment-variables)
- [Step 4: Database Migration](#step-4-database-migration)
- [Step 5: Prepare Your Repository](#step-5-prepare-your-repository)
- [Step 6: Deploy to App Platform](#step-6-deploy-to-app-platform)
- [Step 7: Configure Custom Domain](#step-7-configure-custom-domain)
- [Step 8: Verify Deployment](#step-8-verify-deployment)
- [Post-Deployment Steps](#post-deployment-steps)
- [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

✅ Before you begin, ensure you have:
- DigitalOcean account (create at https://www.digitalocean.com)
- GitHub account with repository access
- Custom domain name (optional, but recommended)
- Basic familiarity with terminal/command line
- Understanding of environment variables and secrets management

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    DigitalOcean App Platform                 │
├──────────────────────┬──────────────────────┬────────────────┤
│    Frontend (React)  │   Backend (Node.js)  │  Managed DB    │
│   Static Site        │   Express API        │  PostgreSQL    │
│   - React App        │   - REST API         │  - 3 node      │
│   - CDN Delivered    │   - 1-3 scaling      │    cluster     │
│   - Auto SSL         │   - Auto SSL         │  - Automated   │
│                      │   - Health Checks    │    backups     │
└──────────────────────┴──────────────────────┴────────────────┘
                              ↑
                              │
                         Let's Encrypt SSL
                      (Auto Renewal Included)
                              ↑
                         ┌─────────┐
                         │  Domain │
                         └─────────┘
```

---

## Step 1: DigitalOcean Account & Initial Setup

### 1.1 Create DigitalOcean Account

1. Go to https://www.digitalocean.com
2. Click "Sign Up"
3. Create account with email
4. Verify email and complete registration
5. Add payment method (credit card required)

### 1.2 Create API Token

1. Go to Dashboard → Account → API
2. Click "Generate New Token"
3. Name it: `getknowledge-deployment`
4. Select both "Read" and "Write" scopes
5. Copy and save the token (you'll need it for doctl)

### 1.3 Install doctl CLI (Optional but Recommended)

```bash
# Install doctl from https://github.com/digitalocean/doctl/releases
# Or using package manager:

# macOS
brew install doctl

# Ubuntu/Debian
sudo apt-get install doctl

# Windows - Download from: https://github.com/digitalocean/doctl/releases/download/v1.98.4/doctl-1.98.4-windows-amd64.zip

# Authenticate doctl
doctl auth init
# Paste your API token when prompted
```

---

## Step 2: Create Managed PostgreSQL Cluster

### Option A: Using DigitalOcean Console (Easiest)

1. **Login to DigitalOcean Dashboard**
   - Go to https://cloud.digitalocean.com

2. **Navigate to Databases**
   - Left menu → Manage → Databases → Create Database

3. **Configure PostgreSQL Cluster**
   - **Cluster Name**: `getknowledge-prod`
   - **PostgreSQL Version**: 15 (latest stable)
   - **Engine**: PostgreSQL
   - **Region**: Choose based on your audience (e.g., `NYC3` for US East)
   - **Size**: Start with **db-s-2vcpu-4gb** ($60/month)
     - 2 vCPU, 4GB RAM, 100GB SSD
     - Scales easily to larger sizes if needed
   - **Number of Nodes**: 3 (high availability)
   - **Backups**: Enable (daily, retained 30 days)

4. **Click "Create Database Cluster"**
   - Wait 5-10 minutes for cluster to initialize

5. **Note Database Credentials**
   - Username: `getknowledge_user` (auto-generated)
   - Password: Save securely
   - Connection string will be provided
   - Format: `postgresql://user:password@host:25060/dbname`

### Option B: Using doctl CLI

```bash
doctl databases create \
  --name getknowledge-prod \
  --engine pg \
  --version 15 \
  --region nyc3 \
  --num-nodes 3 \
  --size db-s-2vcpu-4gb
```

### 2.1 Create Database User & Database

```bash
# Using doctl
doctl databases user create <cluster-id> getknowledge_user

# Using psql
# (Get connection string from DigitalOcean console)
psql "postgresql://doadmin:password@db-host:25060/defaultdb"

# Then run:
CREATE DATABASE getknowledge_prod;
CREATE USER getknowledge_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE getknowledge_prod TO getknowledge_user;
```

---

## Step 3: Configure Environment Variables

### 3.1 Prepare Production Environment File

1. **Copy the template**
   ```bash
   cp .env.production .env.production.local
   ```

2. **Generate secure values**
   ```bash
   # Generate JWT Secret
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   # Output: abc123def456... (32-char hex string)
   
   # Generate Session Secret
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Fill in the values in `.env.production.local`**
   ```env
   # Database (from DigitalOcean cluster)
   DB_HOST=db-xyzabc-do-user-123.db.ondigitalocean.com
   DB_PORT=25060
   DB_NAME=getknowledge_prod
   DB_USER=getknowledge_user
   DB_PASSWORD=your_secure_password_here
   
   # Security
   JWT_SECRET=Your_32_char_hex_string_here
   SESSION_SECRET=Your_32_char_hex_string_here
   
   # Domain
   CORS_ORIGIN=https://getknowledge.your-domain.com
   API_DOMAIN=api.getknowledge.your-domain.com
   ```

4. **DO NOT commit this file to Git**
   - Add to `.gitignore` if not already there
   - Upload secrets to DigitalOcean App Platform instead

---

## Step 4: Database Migration

### 4.1 Connect to Your PostgreSQL Cluster

```bash
# Install psql if needed
# macOS: brew install postgresql
# Ubuntu: sudo apt-get install postgresql-client

# Get connection string from DigitalOcean console
# Format: postgresql://user:password@host:port/database

# Connect using psql
psql "postgresql://getknowledge_user:password@db-host:25060/getknowledge_prod"
```

### 4.2 Run Migration Script

```bash
# Option 1: Using psql (Recommended)
psql "postgresql://getknowledge_user:password@db-host:25060/getknowledge_prod" < deployment/migrate.sql

# Option 2: Copy-paste file contents in DigitalOcean console
# 1. Go to your cluster in DigitalOcean
# 2. Click "Connection Pool"
# 3. Open PgAdmin or use built-in SQL editor
# 4. Copy contents of deployment/migrate.sql
# 5. Paste and execute
```

### 4.3 Verify Migration

```bash
# Connect and verify tables were created
psql "postgresql://user:password@host:25060/getknowledge_prod"

# List all tables
\dt

# Should see:
# - admin_users
# - users
# - courses
# - practice_questions
# - practice_sessions
# - user_answers
# - daily_challenges
# - admin_audit_log
# - user_activity_log
# - subscriptions
# - payment_history
```

### 4.4 Create Initial Admin User (from your local machine or server)

```bash
# SSH or run locally
node -e "
const bcrypt = require('bcrypt');
const password = 'your_secure_admin_password_here';
bcrypt.hash(password, 10, (err, hash) => {
  console.log('Password hash:', hash);
});
"

# Then insert into database:
psql "postgresql://getknowledge_user:password@host:25060/getknowledge_prod"

INSERT INTO admin_users (email, firstName, lastName, password_hash, role, status)
VALUES (
  'admin@getknowledge.com',
  'Admin',
  'User',
  'bcrypt_hash_from_above',
  'admin',
  'active'
);
```

---

## Step 5: Prepare Your Repository

### 5.1 Update GitHub Repository

```bash
cd /path/to/getknowledge/repo

# Add all deployment files
git add .
git commit -m "feat: add production deployment configuration"

# If deploying from a specific branch
git checkout main
git push origin main
```

### 5.2 Ensure Required Files Exist

```
✅ app.yaml (DigitalOcean App Platform config)
✅ .env.production (environment template)
✅ docker/Dockerfile (for backend)
✅ backend/package.json (with build & start scripts)
✅ frontend/package.json (with build script)
✅ backend/tsconfig.json (TypeScript config)
✅ deployment/migrate.sql (database migrations)
```

### 5.3 Update app.yaml with Your Details

```yaml
# In app.yaml, replace these values:

# Backend service
- name: api
  github:
    repo: YOUR_GITHUB_USERNAME/getknowledge  # Update this!
    branch: main

# Frontend service
- name: web
  github:
    repo: YOUR_GITHUB_USERNAME/getknowledge  # Update this!
    branch: main

# Domain
domains:
  - domain: getknowledge.your-domain.com    # Update this!

# Environment variables
- key: CORS_ORIGIN
  value: https://getknowledge.your-domain.com  # Update this!
```

---

## Step 6: Deploy to App Platform

### 6.1 Create App via DigitalOcean Console (Easiest)

1. **Login to DigitalOcean Dashboard**
   - https://cloud.digitalocean.com

2. **Go to Apps Portal**
   - Click "Apps" → "Create Apps" → "Get Started"

3. **Connect GitHub Repository**
   - Click "GitHub" button
   - Authorize DigitalOcean access to your GitHub account
   - Select `YOUR_USERNAME/getknowledge` repository
   - Select branch: `main`

4. **Review Detected Configuration**
   - DigitalOcean should detect your `app.yaml` file
   - Review the app structure:
     - Backend service (Node.js)
     - Frontend service (Static site)
     - PostgreSQL database
   - All configuration should match `app.yaml`

5. **Configure Environment Variables**
   - Click "Edit" → "Environment"
   - Add all variables from `.env.production`:
     ```
     NODE_ENV=production
     DB_HOST=<from your cluster>
     DB_PORT=25060
     DB_NAME=getknowledge_prod
     DB_USER=getknowledge_user
     DB_PASSWORD=<secure password>
     JWT_SECRET=<your 32-char hex string>
     CORS_ORIGIN=https://getknowledge.your-domain.com
     ```

6. **Review Resources**
   - **Backend**: basic-s (1 vCPU, 512MB RAM, auto-scaling)
   - **Frontend**: static site (CDN included)
   - **Database**: Your managed PostgreSQL cluster
   - Estimate: ~$15/month for app platform + ~$60/month for database

7. **Launch Application**
   - Click "Create Resources"
   - Wait for deployment (5-10 minutes)
   - You'll get temporary `.ondigitalocean.app` domain

### 6.2 Deploy Using DigitalOcean CLI (Alternative)

```bash
# Install and authenticate (if not already done)
doctl auth init

# Create app from app.yaml
doctl apps create --spec app.yaml

# Or update existing app
doctl apps spec set <app-id> --spec=app.yaml
doctl apps update <app-id>
```

### 6.3 Monitor Deployment

```bash
# View deployment logs
doctl apps logs <app-id>

# View app status
doctl apps get <app-id>

# Wait for services to be ACTIVE
# Once active, you'll receive URLs for:
# - api.<app-name>.ondigitalocean.app (backend)
# - <app-name>.ondigitalocean.app (frontend)
```

---

## Step 7: Configure Custom Domain

### 7.1 Register Domain (if needed)

- Use any registrar (Namecheap, GoDaddy, Route53, etc.)
- Or register with DigitalOcean:
  1. Go to Dashboard → Manage → Domains
  2. Click "Add Domain"
  3. Follow registration process

### 7.2 Add Domain to DigitalOcean

1. **Go to Apps Dashboard**
   - Select your GetKnowledge app

2. **Click "Settings" → "Domains"**
   - Click "Add Domain"
   - Enter: `getknowledge.your-domain.com`
   - For API subdomain: Add `api.getknowledge.your-domain.com`

3. **Add DNS Records**
   - DigitalOcean will provide these or you configure manually:

   **If domain managed by DigitalOcean:**
   - Automatically handled, just verify DNS propagation

   **If domain at external registrar:**
   - Update nameservers to DigitalOcean:
     1. Login to your registrar
     2. Change nameservers to:
        - `ns1.digitalocean.com`
        - `ns2.digitalocean.com`
        - `ns3.digitalocean.com`
     3. Wait 24-48 hours for propagation

### 7.3 Verify DNS Configuration

```bash
# Check DNS resolution
nslookup getknowledge.your-domain.com
# or
dig getknowledge.your-domain.com

# Should return DigitalOcean app IP
```

---

## Step 8: Verify Deployment

### 8.1 Test Backend API

```bash
# Test health endpoint
curl https://api.getknowledge.your-domain.com/health
# Expected response: {"status":"ok","timestamp":"2024-01-10T..."}

# Test admin login
curl -X POST https://api.getknowledge.your-domain.com/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@getknowledge.com","password":"your_password"}'
```

### 8.2 Test Frontend

1. Open in browser: `https://getknowledge.your-domain.com`
2. Should no longer show build errors
3. Should connect to backend at `https://api.getknowledge.your-domain.com`
4. Try logging in with admin credentials

### 8.3 Verify SSL Certificate

```bash
# Check SSL certificate
curl -vI https://getknowledge.your-domain.com
# Should show:
# - Certificate: Let's Encrypt
# - Expires: Valid for 90 days
# - Auto-renewal enabled by DigitalOcean

# Or use online tool:
# https://www.sslshopper.com/ssl-checker.html
```

### 8.4 Check Database Connection

```bash
# SSH into backend (or check logs)
# Connection string should use your managed database
# Verify no connection errors in app logs

# From backend logs, should see:
# "Database connected successfully"
# "Server running on port 5000"
```

---

## Post-Deployment Steps

### 9.1 Create Admin Accounts

```bash
# Login to frontend with admin credentials
# Email: admin@getknowledge.com
# Password: Your secure password from Step 4.4
```

### 9.2 Configure Application Settings

1. **Login to Admin Dashboard**
   - Navigate to Settings page
   - Configure email settings
   - Set up file storage (S3/Spaces)
   - Configure logging and monitoring

2. **Load Initial Data**
   - Import sample courses
   - Add practice questions
   - Set up daily challenges

### 9.3 Setup Monitoring (Recommended)

```bash
# Enable DigitalOcean Monitoring:
# 1. Go to your app → Settings → Monitoring
# 2. Enable "Monitor your app"
# 3. Receive alerts for CPU, memory, HTTP errors
```

### 9.4 Configure Backups

```bash
# DigitalOcean Managed PostgreSQL includes:
# ✅ Automatic daily backups
# ✅ 30-day retention
# ✅ Point-in-time recovery
# ✅ Automated failover

# View backups:
doctl databases backup list <cluster-id>
```

---

## Monitoring & Maintenance

See [MONITORING.md](MONITORING.md) for detailed monitoring setup instructions.

---

## Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues and solutions.

---

## Quick Reference

| Metric | Details |
|--------|---------|
| **Deployment Time** | 10-15 minutes |
| **Estimated Monthly Cost** | $75-150 (varies with usage) |
| **Uptime SLA** | 99.95% |
| **Auto-scaling** | Yes (backend only) |
| **SSL/TLS** | Let's Encrypt (auto-renew) |
| **Backups** | Daily (30-day retention) |
| **Database HA** | 3-node cluster |

---

## Support & Documentation

- **DigitalOcean Docs**: https://docs.digitalocean.com/
- **App Platform**: https://docs.digitalocean.com/products/app-platform/
- **PostgreSQL**: https://docs.digitalocean.com/products/databases/postgresql/
- **Issues**: Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

**Last Updated**: January 2024  
**Version**: 1.0.0
